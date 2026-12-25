"use client";
import { signIn } from "next-auth/react";

export default function SignInFirst() {
    return (
        <main className="flex min-h-screen flex-col items-center justify-center gap-4">
            <p>Please sign in to manage your reservations.</p>
            <button className="rounded-lg bg-gray-700 px-4 py-2 hover:bg-gray-600" onClick={() => signIn()}>Sign In</button>
        </main>
    );
}
