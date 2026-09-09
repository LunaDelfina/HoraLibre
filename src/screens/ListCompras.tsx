import { useMemo } from "react"
import itemsComprados from "../data/ItemsComprados.json"
import type { ItemCompradoProps } from "../types/movimiento.types"
import { esFechaHoy } from "../utils/fecha"

type DiaAgrupado = {
    items: ItemCompradoProps[]
    diaLabel: string
}

function diaLabelDe(fechaISO: string) {
    if (esFechaHoy(fechaISO)) return "Hoy"

    return new Date(fechaISO)
        .toLocaleDateString("es-AR", { day: "numeric", month: "long" })
        .replace(/ de (\p{L})/u, (_, inicial) => ` de ${inicial.toUpperCase()}`)
}

function ItemComprado({ item }: { item: ItemCompradoProps }) {
    const colorSecundario = item.colorCategoria === "teal" ? "rgba(46, 196, 182, 0.25)" : "rgba(242, 101, 60, 0.25)"
    const colorBadgeTexto = item.colorCategoria === "teal" ? "#0F6E56" : "#F2653C"

    return (
        <div className="flex w-full bg-crema justify-between items-center">
            <div className="flex gap-3 items-center">
                <div
                    className="w-12 h-12 p-2 rounded-full flex items-center justify-center overflow-hidden shrink-0"
                    style={{ backgroundColor: colorSecundario }}
                >
                    {item.foto && (
                        <img src={item.foto} alt="" className="w-full h-full object-contain" />
                    )}
                </div>
                <div className="flex flex-col">
                    <h3 className="font-bold text-md text-carbon">{item.titulo}</h3>
                    <p className="font-ligher text-xs mb-1">
                        Para {item.hijo} · {item.cantidad} {item.cantidad === 1 ? "unidad" : "unidades"}
                    </p>
                    <div className="px-2 py-1 rounded-lg w-fit flex gap-1" style={{ background: colorSecundario }}>
                        <p className="font-semibold text-xs" style={{ color: colorBadgeTexto }}>{item.categoria}</p>
                    </div>
                </div>
            </div>
            <div className="flex flex-col">
                <p className="font-display font-bolder text-xl text-gris">-${item.precio}</p>
                <p className="text-xs text-right font-bold text-gris">{item.hora}</p>
            </div>
        </div>
    )
}

export default function ListCompras({ hijoActivo }: { hijoActivo: string }) {
    const itemsDelHijo = useMemo(() => {
        return (itemsComprados as ItemCompradoProps[])
            .filter((item) => item.hijo === hijoActivo)
            .sort((a, b) => `${b.fecha}${b.hora}`.localeCompare(`${a.fecha}${a.hora}`))
    }, [hijoActivo])

    const agrupadosPorDia = useMemo(() => {
        return itemsDelHijo.reduce((acumulador: Record<string, DiaAgrupado>, item) => {
            const dia = new Date(item.fecha).toLocaleDateString("es-AR", { day: "2-digit", month: "2-digit", year: "numeric" })

            if (!acumulador[dia]) {
                acumulador[dia] = { items: [], diaLabel: diaLabelDe(item.fecha) }
            }
            acumulador[dia].items.push(item)
            return acumulador
        }, {})
    }, [itemsDelHijo])

    return (
        <div className="flex flex-col w-full px-8 gap-4 mt-2">
            <h2 className="font-display font-[900] text-xl text-carbon">
                Compras y pedidos de {hijoActivo}
            </h2>

            {itemsDelHijo.length === 0 ? (
                <p className="text-sm text-gris font-semibold">
                    Todavía no hay compras ni pedidos para mostrar.
                </p>
            ) : (
                <div className="flex flex-col gap-6">
                    {Object.entries(agrupadosPorDia).map(([dia, { items: itemsDelDia, diaLabel }]) => (
                        <div key={dia} className="flex flex-col gap-3">
                            <h3 className="text-xs font-[900] text-gris">{diaLabel}</h3>
                            <div className="flex flex-col gap-6">
                                {itemsDelDia.map((item) => (
                                    <ItemComprado key={item.id} item={item} />
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}
