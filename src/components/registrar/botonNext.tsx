import type { ButtonHTMLAttributes } from "react"

type BotonNextProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "className">

export default function BotonNext({ type = "button", ...buttonProps }: BotonNextProps) {
    return (
        <button
            type={type}
            className="flex w-full items-center justify-center gap-3 rounded bg-naranja py-3 font-display text-lg font-semibold tracking-widest text-crema transition-colors duration-300 enabled:active:opacity-90 disabled:bg-gris/75"
            {...buttonProps}
        >
            Siguiente
            <svg
                viewBox="0 0 34 16"
                className="w-8"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
            >
                <path d="M1 8H33M25 1L33 8L25 15" />
            </svg>
        </button>
    )
}
