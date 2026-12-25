"use client";
import Link from "next/link";
import { signIn, signOut, useSession } from "next-auth/react";

const outlined = "px-3 sm:px-6 py-2 border border-white rounded-lg hover:bg-white hover:text-black transition";

export default function TopMenu() {
    const { data: session } = useSession();

    return (
        <nav className="fixed top-0 z-10 w-full h-20 bg-black shadow-md flex items-center justify-between px-4 sm:px-6 text-sm sm:text-base">
            <div className="flex gap-4 sm:gap-6 font-medium">
                <Link href="/" className="hover:text-gray-300 transition">Home</Link>
                <Link href="/carinfo" className="hover:text-gray-300 transition">Car Info</Link>
            </div>

            {session ? (
                <div className="flex items-center gap-2 sm:gap-4">
                    <Link href="/myreservation" className="px-3 sm:px-6 py-2 bg-white text-gray-900 rounded-lg hover:bg-gray-200 transition">
                        {session.user.name}
                    </Link>
                    <button className={outlined} onClick={() => signOut({ callbackUrl: "/" })}>Sign Out</button>
                </div>
            ) : (
                <div className="flex gap-2 sm:gap-4">
                    <button className={outlined} onClick={() => signIn()}>Sign In</button>
                    <Link href="/register" className={outlined}>Register</Link>
                </div>
            )}
        </nav>
    );
}
