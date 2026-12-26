import { Link } from "react-router-dom"

export default function PieRegistro() {
    return (
        <div className="mt-auto w-full pt-8">
            {/* -mb-px evita que se vea una línea naranja entre la curva y el bloque */}
            <svg viewBox="0 0 402 75" className="-mb-px block h-auto w-full" aria-hidden="true">
                <path className="fill-crema" d="M0 75Q201 -75 402 75Z" />
            </svg>
            <div className="bg-crema px-8 pb-[calc(2rem+env(safe-area-inset-bottom))] text-center text-sm text-carbon">
                <p>¿Ya tenés cuenta? ¡Geniaaaal!</p>
                <p>
                    Vamos a{" "}
                    <Link to="/" className="font-bold underline decoration-teal decoration-2 underline-offset-2">
                        Iniciar Sesión
                    </Link>
                </p>
            </div>
        </div>
    )
}
