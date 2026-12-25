import { ReservationItem } from "@/interfaces";
import api from "./api";

export default async function getReservations(token: string) {
    const { data } = await api<{ data: ReservationItem[] }>("/bookings", { token });
    return data;
}
