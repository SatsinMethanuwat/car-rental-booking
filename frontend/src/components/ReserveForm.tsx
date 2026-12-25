"use client";
import DateRangeForm from "./DateRangeForm";
import makeReservation from "@/libs/makeReservation";

export default function ReserveForm({ id, name, token }: { id: string; name: string; token: string }) {
    return (
        <DateRangeForm title="Reserve" onSubmit={(date, returnDate) => makeReservation(id, token, date, returnDate)}>
            <p className="text-center text-lg">Car provider: <strong>{name}</strong></p>
        </DateRangeForm>
    );
}
