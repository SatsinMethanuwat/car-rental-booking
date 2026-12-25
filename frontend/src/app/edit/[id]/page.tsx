import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/authOptions";
import EditForm from "@/components/EditForm";
import SignInFirst from "@/components/SignInFirst";

export default async function EditPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const session = await getServerSession(authOptions);
    if (!session) return <SignInFirst />;
    return <EditForm id={id} token={session.user.token} />;
}
