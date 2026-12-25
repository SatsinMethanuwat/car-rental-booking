import { AuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import userLogIn from "@/libs/userLogIn";

export const authOptions: AuthOptions = {
    providers: [
        CredentialsProvider({
            name: "Credentials",
            credentials: {
                email: { label: "Email", type: "email", placeholder: "email" },
                password: { label: "Password", type: "password" },
            },
            async authorize(credentials) {
                if (!credentials) return null;
                try {
                    const { _id, name, email, role, token } = await userLogIn(credentials.email, credentials.password);
                    return { id: _id, _id, name, email, role, token };
                } catch {
                    // null makes NextAuth show its "check your details" message
                    return null;
                }
            },
        }),
    ],
    // The API token lasts 7 days by default, so the website session should not outlive it
    session: { strategy: "jwt", maxAge: 7 * 24 * 60 * 60 },
    callbacks: {
        async jwt({ token, user }) {
            return { ...token, ...user };
        },
        async session({ session, token }) {
            session.user = token as any;
            return session;
        },
    },
};
