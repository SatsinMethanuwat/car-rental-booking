import { CarItem } from "@/interfaces";
import api from "./api";

export default function getCarprovider(id: string) {
    return api<{ data: CarItem }>(`/carproviders/${encodeURIComponent(id)}`);
}
