import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/authOptions";
import ReserveForm from "@/components/ReserveForm";
import SignInFirst from "@/components/SignInFirst";
import getCarprovider from "@/libs/getCarprovider";

export default async function ReservePage({ params }: { params: Promise<{ cid: string }> }) {
    const { cid } = await params;
    const session = await getServerSession(authOptions);
    if (!session) return <SignInFirst />;

    const { data: car } = await getCarprovider(cid);
    return <ReserveForm id={car.id} name={car.name} token={session.user.token} />;
}
