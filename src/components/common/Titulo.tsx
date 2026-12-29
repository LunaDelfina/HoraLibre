interface TituloProps {
    texto: string
}

export default function Titulo({ texto }: TituloProps) {
    return (
        <div className="mx-auto w-fit -rotate-3 text-naranja">
            <h1 className="text-center font-display text-4xl font-semibold">{texto}</h1>
            {/* Subrayado a mano: va hacia la derecha y vuelve */}
            <svg
                viewBox="0 0 150 17"
                className="ml-[21%] mt-1 w-0 min-w-[58%]"
                fill="none"
                stroke="currentColor"
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
            >
                <path d="M3 4H147L82 13" />
            </svg>
        </div>
    )
}
