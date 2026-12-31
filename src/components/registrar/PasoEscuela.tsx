import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import Titulo from "../common/Titulo"
import Subtitulo from "./Subtitulo"
import Campo from "../common/Campo"
import BotonNext from "./botonNext"
import { useRegistro, type Escuela } from "./useRegistro"
import { supabase } from "../../lib/supabase"




export default function PasoEscuela() {
    const { escuela, setEscuela } = useRegistro()
    const [texto, setTexto] = useState(escuela?.nombre ?? "")
    const [resultados, setResultados] = useState<Escuela[] | null>(null)

    const navigate = useNavigate()


    useEffect(() => {
        const buscando = texto.trim()
        if (escuela || buscando.length < 2) return
        let vigente = true
        const espera = setTimeout(async () => {
            const { data, error } = await supabase
                .from("escuelas")
                .select("id,nombre,localidad")
                .ilike("nombre", `%${buscando}%`)
                .limit(8)

            if (error) console.error(error)
            else if (vigente) setResultados(data)
        }, 300)
        return () => { vigente = false; clearTimeout(espera) }
    }, [texto, escuela])

    return (
        <div className="flex flex-col gap-3">
            <Titulo texto="¡Bienvenido!" />
            <Subtitulo texto="Un gusto verte por aquí, comencemos a conocernos." />
            {/* La lista flota sobre el card, como un select, para no cambiarle el alto */}
            <div className="relative">
                <Campo id="escuela"
                    label="Busca tu escuela"
                    color="naranja"
                    type="search"
                    autoComplete="off"
                    value={texto}
                    onChange={(e) => {
                        setTexto(e.target.value)
                        setEscuela(null)
                        setResultados(null)
                    }} />
                {resultados && !escuela && (
                    <ul className="absolute inset-x-0 top-full z-10 mt-1 max-h-52 divide-y divide-naranja/20 overflow-y-auto rounded-md border-2 border-naranja bg-crema shadow-lg">
                        {resultados.length === 0 && <li className="px-3.5 py-3 text-sm">No encontramos esa escuela</li>}
                        {resultados.map((e) => (
                            <li key={e.id}>
                                <button
                                    type="button"
                                    className="w-full px-3.5 py-2 text-left text-carbon hover:bg-naranja/10 active:bg-naranja/20"
                                    onClick={() => {
                                        setEscuela(e)
                                        setTexto(e.nombre)
                                    }}
                                >
                                    <span className="font-bold">{e.nombre}</span>
                                    <span className="block text-sm">{e.localidad}</span>
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
            <BotonNext
                disabled={!escuela}
                onClick={() => navigate("/registro/cuenta")}
            />
        </div>
    )
}