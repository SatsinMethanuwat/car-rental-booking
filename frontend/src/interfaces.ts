export interface CarItem {
    id: string;
    name: string;
    description: string;
    picture?: string;
    address: string;
    district: string;
    province: string;
    tel: string;
}

export interface ReservationItem {
    _id: string;
    date: string;
    returnDate: string;
    user: string;
    // null when the provider no longer exists
    carprovider: Pick<CarItem, "name" | "address" | "tel"> | null;
}
