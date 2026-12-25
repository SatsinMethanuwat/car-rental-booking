import Link from "next/link";

export default function Banner() {
    return (
        <div className="relative w-full h-screen">
            <div className="absolute inset-0 bg-cover bg-center bg-[url(/img/cover.jpg)]" />
            <div className="relative flex flex-col items-center justify-center h-full text-center">
                <h1 className="text-5xl md:text-6xl font-serif font-bold tracking-wide">BACKDOOR</h1>
                <p className="text-lg md:text-2xl font-serif mt-4">Start your journey with us</p>
                <Link href="/carinfo" className="mt-8 px-6 py-3 bg-gray-700/80 hover:bg-gray-600 transition rounded-lg shadow-md text-xl">
                    Reserve
                </Link>
            </div>
        </div>
    );
}
