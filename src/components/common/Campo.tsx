import type { InputHTMLAttributes } from "react"

const colores = {
    blanco: { borde: "border-crema", label: "text-crema", texto: "text-crema" },
    naranja: { borde: "border-naranja", label: "text-naranja", texto: "text-carbon" },
}

type CampoProps = Omit<InputHTMLAttributes<HTMLInputElement>, "color"> & {
    id: string
    label: string
    color: keyof typeof colores
}

export default function Campo({ id, label, color, ...inputProps }: CampoProps) {
    const { borde, label: colorLabel, texto } = colores[color]

    return (
        <fieldset className={`min-w-0 rounded-md border-2 ${borde}`}>
            <legend className={`ml-1.5 px-2 text-sm font-bold ${colorLabel}`}>
                <label htmlFor={id}>{label}</label>
            </legend>
            <input
                id={id}
                className={`w-full bg-transparent px-3.5 pt-1 pb-3 outline-none ${texto}`}
                {...inputProps}
            />
        </fieldset>
    )
}
