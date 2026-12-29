interface SubtituloProps {
    texto: string
}

export default function Subtitulo({ texto }: SubtituloProps) {
    return <h2 className="mt-4 text-left text-base text-carbon font-bold text-sm">{texto}</h2>
}
