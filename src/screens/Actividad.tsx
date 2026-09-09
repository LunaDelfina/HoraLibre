import { useState } from "react";
import type { Hijo } from "../types/actividad.types";
import HijosSlider from "../components/actividad/NiñoCard";
import OndaSaldo from "../components/home/OndaSaldo.tsx";
import ListCompras from "./ListCompras.tsx";

function Actividad() {
    const [hijoActivo, setHijoActivo] = useState<Hijo | null>(null);

    return (
        <div className="flex flex-col w-full">
            <section className="relative flex flex-col items-center justify-center gap-1 w-full">
                <HijosSlider onHijoVisible={setHijoActivo} />

                <OndaSaldo className="absolute inset-0 w-full h-full z-[-4]" />
            </section>

            {hijoActivo && (
                <ListCompras hijoActivo={hijoActivo.nombre} />
            )}
        </div>
    );
}

export default Actividad;