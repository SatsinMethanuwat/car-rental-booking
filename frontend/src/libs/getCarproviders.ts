import { CarItem } from "@/interfaces";
import api from "./api";

export default function getCarproviders() {
    return api<{ count: number; total: number; data: CarItem[] }>("/carproviders?limit=100");
}
