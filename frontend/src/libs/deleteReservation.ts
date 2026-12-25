import api from "./api";

export default function deleteReservation(id: string, token: string) {
    return api(`/bookings/${encodeURIComponent(id)}`, { method: "DELETE", token });
}
