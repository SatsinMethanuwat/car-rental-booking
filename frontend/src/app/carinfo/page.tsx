import { Suspense } from "react";
import { LinearProgress } from "@mui/material";
import CarproviderCatalog from "@/components/CarproviderCatalog";

export default function CarInfoPage() {
    return (
        <main className="min-h-screen pt-20">
            <Suspense fallback={<div className="p-20">Loading...<LinearProgress /></div>}>
                <CarproviderCatalog />
            </Suspense>
        </main>
    );
}
