"use client";
import { useState } from "react";
import { Alert, Button } from "@mui/material";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs, { Dayjs } from "dayjs";
import { useRouter } from "next/navigation";

interface Props {
    title: string;
    children?: React.ReactNode;
    onSubmit: (date: string, returnDate: string) => Promise<unknown>;
}

// Shared by the "reserve" and "edit" pages
export default function DateRangeForm({ title, children, onSubmit }: Props) {
    const router = useRouter();
    const [date, setDate] = useState<Dayjs | null>(null);
    const [returnDate, setReturnDate] = useState<Dayjs | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);

    const submit = async (event: React.FormEvent) => {
        event.preventDefault();
        if (!date?.isValid() || !returnDate?.isValid()) {
            return setError("Please choose both dates.");
        }
        if (returnDate.isBefore(date, "day")) {
            return setError("The return date cannot be before the pick-up date.");
        }

        setError(null);
        setSaving(true);
        try {
            await onSubmit(date.format("YYYY-MM-DD"), returnDate.format("YYYY-MM-DD"));
            router.push("/myreservation");
        } catch (err) {
            setError(err instanceof Error ? err.message : "Something went wrong.");
            setSaving(false);
        }
    };

    return (
        <main className="flex min-h-screen justify-center px-4 pt-32">
            <form onSubmit={submit} className="h-fit w-full max-w-3xl space-y-6 rounded-lg bg-white p-6 text-gray-900 shadow-lg">
                <h1 className="text-center font-serif text-4xl">{title}</h1>
                {children}
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <DatePicker label="Pick-up date" value={date} onChange={setDate} minDate={dayjs()} />
                        <DatePicker label="Return date" value={returnDate} onChange={setReturnDate} minDate={date ?? dayjs()} />
                    </div>
                </LocalizationProvider>
                {error && <Alert severity="error">{error}</Alert>}
                <Button type="submit" fullWidth variant="contained" size="large" disabled={saving}>
                    {saving ? "Saving..." : "Submit"}
                </Button>
            </form>
        </main>
    );
}
