import api from "./api";

export default function updateReservation(id: string, token: string, date: string, returnDate: string) {
    return api(`/bookings/${encodeURIComponent(id)}`, { method: "PUT", token, body: { date, returnDate } });
}
