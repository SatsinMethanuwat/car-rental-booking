import api from "./api";

export default function makeReservation(carproviderId: string, token: string, date: string, returnDate: string) {
    return api(`/carproviders/${encodeURIComponent(carproviderId)}/bookings`, {
        method: "POST",
        token,
        body: { date, returnDate },
    });
}
