interface CasillaProps {
    texto: string
    checked: boolean
    onChange: (checked: boolean) => void
}

export default function Casilla({ texto, checked, onChange }: CasillaProps) {
    return (
        <label className="flex cursor-pointer items-start gap-2 text-sm font-bold text-gris">
            <span className="relative mt-0.5 h-4 w-4 shrink-0">
                <input
                    type="checkbox"
                    className="peer absolute inset-0 m-0 h-full w-full cursor-pointer appearance-none rounded-sm border-2 border-teal bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-carbon"
                    checked={checked}
                    onChange={(e) => onChange(e.target.checked)}
                />
                <svg
                    viewBox="0 0 16 16"
                    className="pointer-events-none absolute inset-0 hidden text-teal peer-checked:block"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                >
                    <path d="M4.5 8.5L7 11L11.5 4.5" />
                </svg>
            </span>
            {texto}
        </label>
    )
}
