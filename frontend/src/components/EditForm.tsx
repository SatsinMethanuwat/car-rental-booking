"use client";
import DateRangeForm from "./DateRangeForm";
import updateReservation from "@/libs/updateReservation";

export default function EditForm({ id, token }: { id: string; token: string }) {
    return <DateRangeForm title="Edit dates" onSubmit={(date, returnDate) => updateReservation(id, token, date, returnDate)} />;
}
