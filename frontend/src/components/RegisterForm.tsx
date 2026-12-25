"use client";
import { useState } from "react";
import { signIn } from "next-auth/react";
import userRegister from "@/libs/userRegister";

const fields = [
    { name: "name", label: "Name", type: "text", autoComplete: "name" },
    { name: "tel", label: "Telephone", type: "tel", autoComplete: "tel" },
    { name: "email", label: "Email", type: "email", autoComplete: "email" },
    { name: "password", label: "Password (at least 6 characters)", type: "password", autoComplete: "new-password", minLength: 6 },
];

export default function RegisterForm() {
    const [error, setError] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);

    const submit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const value = (name: string) => String(form.get(name));

        setError(null);
        setSaving(true);
        try {
            await userRegister(value("name"), value("tel"), value("email"), value("password"));
            // Sign the new user in straight away
            await signIn("credentials", { email: value("email"), password: value("password"), callbackUrl: "/carinfo" });
        } catch (err) {
            setError(err instanceof Error ? err.message : "Registration failed");
            setSaving(false);
        }
    };

    return (
        <form onSubmit={submit} className="mx-auto max-w-md space-y-4 rounded-lg bg-white px-8 py-6 text-gray-700 shadow-md">
            <h1 className="text-center font-serif text-4xl">Register</h1>
            {fields.map(({ label, ...input }) => (
                <label key={input.name} className="block text-sm font-bold">
                    {label}
                    <input
                        {...input}
                        required
                        className="mt-2 w-full rounded border px-3 py-2 font-normal focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </label>
            ))}
            {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
            <button disabled={saving} className="w-full rounded bg-blue-600 px-4 py-2 font-bold text-white hover:bg-blue-700 disabled:opacity-60">
                {saving ? "Registering..." : "Register"}
            </button>
        </form>
    );
}
