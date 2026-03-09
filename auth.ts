import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { connectToDb } from "./lib/connectToDb";
import { uploadToCloudinary } from "./lib/cloudinary";
import { User } from "./models/user";

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [Google],
  callbacks: {
    async signIn({ user }) {
      try {
        await connectToDb();

        const existingUser = await User.findOne({ email: user.email });
        if (existingUser) return true;

        let imageUrl = user.image ?? "";

        // Upload Google profile picture to Cloudinary (if available)
        if (user.image && user.email) {
          try {
            const uploadResult: any = await uploadToCloudinary(
              user.image,
              user.email.split("@")[0],
            );

            if (uploadResult?.secure_url) {
              imageUrl = uploadResult.secure_url;
            }
          } catch (err) {
            console.error("Cloudinary upload failed:", err);
            // fallback to Google image URL
          }
        }

        await User.create({
          name: user.name,
          email: user.email,
          image: imageUrl,
          role: "user",
        });

        return true;
      } catch (error) {
        console.error("Sign-in error:", error);
        return false;
      }
    },

    async jwt({ token, user }) {
      if (user) {
        await connectToDb();
        const dbUser = await User.findOne({ email: user.email });
        if (dbUser) {
          token.id = dbUser._id.toString();
          token.role = dbUser.role.toString();
          token.image = dbUser.image.toString();
        }

        console.log("JWT Callback - DB User Found:", !!dbUser);
      }
      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
        session.user.image = token.image as string;
      }
      return session;
    },
  },
});
