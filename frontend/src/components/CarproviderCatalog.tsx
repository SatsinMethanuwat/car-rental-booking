import Link from "next/link";
import CarCard from "@/components/CarCard";
import getCarproviders from "@/libs/getCarproviders";

export default async function CarproviderCatalog() {
    const { total, data } = await getCarproviders();

    return (
        <div className="container mx-auto px-4 py-10">
            <h1 className="text-xl font-bold text-center mb-8 font-serif">
                Explore {total} Providers in Our Catalog
            </h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 justify-items-center">
                {data.map((car) => (
                    <Link key={car.id} href={`/carinfo/${car.id}`} className="w-full max-w-sm hover:scale-105 transition-transform">
                        <CarCard name={car.name} desc={car.description} imgSrc={car.picture} />
                    </Link>
                ))}
            </div>
        </div>
    );
}
