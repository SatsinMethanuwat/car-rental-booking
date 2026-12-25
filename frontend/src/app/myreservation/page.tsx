"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import SignInFirst from "@/components/SignInFirst";
import { ReservationItem } from "@/interfaces";
import deleteReservation from "@/libs/deleteReservation";
import getReservations from "@/libs/getReservations";

// Dates are stored as midnight UTC, so read them back in UTC to keep the same day everywhere
const formatDate = (value: string) => new Date(value).toLocaleDateString("en-GB", { timeZone: "UTC" });

export default function MyReservationPage() {
    const { data: session, status } = useSession();
    const token = session?.user.token;
    const [reservations, setReservations] = useState<ReservationItem[] | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!token) return;
        getReservations(token)
            .then(setReservations)
            .catch((err: Error) => setError(err.message));
    }, [token]);

    const remove = async (id: string) => {
        if (!token || !window.confirm("Delete this reservation?")) return;
        try {
            await deleteReservation(id, token);
            setReservations((current) => current?.filter((item) => item._id !== id) ?? null);
            setError(null);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Cannot delete this reservation.");
        }
    };

    if (status === "unauthenticated") return <SignInFirst />;

    return (
        <main className="mx-auto min-h-screen max-w-6xl px-4 pt-28">
            <h1 className="mb-6 text-center font-serif text-3xl font-bold">
                {session?.user.role === "admin" ? "All Reservations" : "My Reservations"}
            </h1>

            {error && <p role="alert" className="mb-4 text-center text-red-400">{error}</p>}
            {!reservations && !error && <p className="text-center text-gray-400">Loading...</p>}
            {reservations?.length === 0 && <p className="text-center text-gray-400">No reservations found.</p>}

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {reservations?.map(({ _id, carprovider, date, returnDate }) => (
                    <div key={_id} className="rounded-lg bg-white p-6 text-gray-600 shadow-md">
                        <h2 className="mb-2 text-xl font-semibold text-gray-900">{carprovider?.name ?? "Provider no longer available"}</h2>
                        {carprovider && (
                            <>
                                <p>{carprovider.address}</p>
                                <p>Tel. {carprovider.tel}</p>
                            </>
                        )}
                        <p className="mt-2">{formatDate(date)} to {formatDate(returnDate)}</p>
                        <div className="mt-4 flex justify-end gap-2">
                            <Link href={`/edit/${_id}`} className="rounded-md border px-3 py-1 text-black hover:border-black">Edit</Link>
                            <button onClick={() => remove(_id)} className="rounded-md bg-red-600 px-3 py-1 text-white hover:bg-red-700">Delete</button>
                        </div>
                    </div>
                ))}
            </div>
        </main>
    );
}
