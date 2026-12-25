import type { Metadata } from "next";
import { getServerSession } from "next-auth";
import "./globals.css";
import NextAuthProvider from "@/providers/NextAuthProvider";
import TopMenu from "@/components/TopMenu";
import { authOptions } from "./api/auth/[...nextauth]/authOptions";

export const metadata: Metadata = {
    title: "Rental Car Booking",
    description: "Browse car rental providers and manage your bookings",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    const session = await getServerSession(authOptions);

    return (
        <html lang="en">
            <body className="font-sans bg-slate-950 text-white">
                <NextAuthProvider session={session}>
                    <TopMenu />
                    {children}
                </NextAuthProvider>
            </body>
        </html>
    );
}
