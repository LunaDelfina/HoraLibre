import { useHijos } from "../../context/HijosContext";
import type { Hijo } from "../../types/actividad.types";
import { useEffect, useRef } from "react";

type HijoCardProps = {
    hijo: Hijo;
    isSelected?: boolean;
    cardRef?: (element: HTMLDivElement | null) => void;
};

type HijosSliderProps = {
    onHijoVisible: (hijo: Hijo) => void;
};

function HijoCard({ hijo, isSelected, cardRef }: HijoCardProps) {
    const nombre = hijo.nombre;

    const fechaNacimiento = hijo.fechaNacimiento
        ? new Date(hijo.fechaNacimiento)
        : null;

    const hoy = new Date();

    const edad =
        fechaNacimiento && !Number.isNaN(fechaNacimiento.getTime())
            ? hoy.getFullYear() -
              fechaNacimiento.getFullYear() -
              (hoy <
              new Date(
                  hoy.getFullYear(),
                  fechaNacimiento.getMonth(),
                  fechaNacimiento.getDate()
              )
                  ? 1
                  : 0)
            : null;

    const cursando = [hijo.grado, edad].filter(Boolean).join(" · ");
    const masComprado = "Pepsi";
    const alergia = "Maní";

    return (
        <div
            ref={cardRef}
            className={`flex flex-col min-w-full shrink-0 bg-white snap-center p-4 scrollbar-hide rounded-lg shadow-md border-2 gap-3 ${
                isSelected ? "border-naranja" : "border-transparent"
            }`}
        >
            <div className="flex items-center gap-3 justify-start">
                <div className="rounded-full overflow-hidden w-24 h-24">
                    <img
                        className="object-cover w-full h-full"
                        src={hijo.foto}
                        alt={nombre}
                    />
                </div>

                <div>
                    <h1 className="text-3xl font-[900] font-display text-naranja">
                        {nombre}
                    </h1>

                    <p className="text-sm font-semibold text-carbon">
                        {cursando} años
                    </p>

                    <p className="text-sm font-lighter text-gris">
                        {hijo.escuela}
                    </p>
                </div>
            </div>

            <div className="flex w-full gap-2">
                <div className="bg-verde/25 w-full px-4 py-3 flex flex-col items-start justify-center rounded-xl">
                    <p className="text-verde font-semibold text-xs">
                        Parece que le gusta
                    </p>

                    <p className="font-[900] text-verde text-sm">
                        {masComprado}
                    </p>
                </div>

                <div className="bg-rojo/25 w-full px-4 py-3 flex flex-col items-start justify-center rounded-xl">
                    <p className="text-rojo font-semibold text-xs">
                        Tiene alergia a
                    </p>

                    <p className="font-[900] text-rojo text-sm">
                        {alergia}
                    </p>
                </div>
            </div>
        </div>
    );
}

export default function HijosSlider({
    onHijoVisible,
}: HijosSliderProps) {
    const sliderRef = useRef<HTMLElement | null>(null);

    // Acá vamos a guardar las referencias a todos los cards
    const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

    const { hijos, hijoSeleccionado } = useHijos();

    useEffect(() => {
        // Si todavía no hay hijos o no existe el slider, no hacemos nada
        if (!hijos || !sliderRef.current) return;

        const observer = new IntersectionObserver(
            (entries) => {
                // Buscamos el card que está visible
                const cardVisible = entries.find(
                    (entry) => entry.isIntersecting
                );

                if (!cardVisible) return;

                // Buscamos qué posición tiene ese elemento
                const index = cardRefs.current.findIndex(
                    (card) => card === cardVisible.target
                );

                // Con ese índice obtenemos el hijo correspondiente
                const hijoVisible = hijos[index];

                if (hijoVisible) {
                    onHijoVisible(hijoVisible);
                }
            },
            {
                // El área visible que usamos como referencia es el slider
                root: sliderRef.current,

                // Consideramos visible un card cuando al menos el 60% está visible
                threshold: 0.6,
            }
        );

        // Observamos cada card
        cardRefs.current.forEach((card) => {
            if (card) {
                observer.observe(card);
            }
        });

        // Limpieza cuando el componente se desmonta
        return () => {
            observer.disconnect();
        };
    }, [hijos, onHijoVisible]);

    if (!hijos || hijos.length === 0) return null;

    return (
        <section
            ref={sliderRef}
            className="flex gap-3 overflow-x-auto snap-x snap-mandatory w-full p-8 mt-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
            {hijos.map((hijo, index) => (
                <HijoCard
                    key={hijo.id}
                    hijo={hijo}
                    isSelected={hijoSeleccionado?.id === hijo.id}
                    cardRef={(element) => {
                        cardRefs.current[index] = element;
                    }}
                />
            ))}
        </section>
    );
}