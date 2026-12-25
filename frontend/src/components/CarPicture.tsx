import Image from "next/image";

// A provider may have no picture, so show a plain box with its name instead
export default function CarPicture({ src, name }: { src?: string; name: string }) {
    if (!src) {
        return (
            <div className="flex h-full min-h-60 w-full items-center justify-center bg-slate-700 p-4 text-center text-slate-200">
                {name}
            </div>
        );
    }
    return <Image src={src} alt={name} width={400} height={300} className="h-full w-full object-cover" />;
}
