import Link from "next/link";
import CarPicture from "@/components/CarPicture";
import getCarprovider from "@/libs/getCarprovider";

export default async function CarproviderDetailPage({ params }: { params: Promise<{ cid: string }> }) {
    const { cid } = await params;
    const { data: car } = await getCarprovider(cid);
    const details = [
        ["Address", car.address],
        ["District", car.district],
        ["Province", car.province],
        ["Telephone", car.tel],
    ];

    return (
        <main className="mx-auto max-w-5xl px-5 pt-28">
            <h1 className="text-center text-xl font-semibold">{car.name}</h1>
            <div className="my-5 flex flex-col gap-5 rounded-lg bg-slate-900 p-5 shadow-lg md:flex-row">
                <div className="overflow-hidden rounded-lg md:w-1/3">
                    <CarPicture src={car.picture} name={car.name} />
                </div>
                <div className="text-gray-300">
                    <p className="mb-3">{car.description}</p>
                    {details.map(([label, value]) => (
                        <p key={label} className="mb-1 text-gray-400">
                            <span className="font-medium text-gray-200">{label}:</span> {value}
                        </p>
                    ))}
                    <Link href={`/reserve/${car.id}`} className="mt-4 inline-block rounded-md bg-gray-700 px-4 py-2 text-white shadow-md transition hover:bg-gray-600">
                        Make Reservation
                    </Link>
                </div>
            </div>
        </main>
    );
}
