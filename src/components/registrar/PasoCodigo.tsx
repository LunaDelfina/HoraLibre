import { useState } from "react"
import { Navigate, useLocation, useNavigate } from "react-router-dom"
import Titulo from "../common/Titulo"
import Subtitulo from "./Subtitulo"
import BotonNext from "./botonNext"
import Casilla from "./Casilla"
import type { DatosRegistro } from "./useRegistro"
import { supabase } from "../../lib/supabase"

const LARGO = 6

export default function PasoCodigo() {
    const navigate = useNavigate()
    const { state } = useLocation()
    const datos = state as DatosRegistro | null
    const [codigo, setCodigo] = useState("")
    const [aceptaTerminos, setAceptaTerminos] = useState(false)
    const [aceptaNoBanco, setAceptaNoBanco] = useState(false)
    const completo = codigo.length === LARGO && aceptaTerminos && aceptaNoBanco
    const [error, setError] = useState("")
    const [enviando, setEnviando] = useState(false)

    if (!datos) return <Navigate to="/registro/escuela" replace />
    const { correo, nombreCompleto, telefono, escuelaId } = datos

    async function terminarRegistro() {
        setError("")
        setEnviando(true)
        const mensaje = await verificarYGuardar()
        setEnviando(false)
        if (mensaje) setError(mensaje)
        else navigate("/actividad")
    }

    // Devuelve el mensaje de error, o null si salió bien
    async function verificarYGuardar() {
        // Ya hay sesión si Confirm email está desactivado, o si el código se verificó y falló el guardado
        const { data: { session } } = await supabase.auth.getSession()
        if (session?.user.email?.toLowerCase() !== correo.toLowerCase()) {
            const { error } = await supabase.auth.verifyOtp({ email: correo, token: codigo, type: "email" })
            if (error) return "No pudimos verificar el código. Revisalo y probá de nuevo."
        }

        const { error } = await supabase.rpc("completar_perfil", {
            p_nombre_completo: nombreCompleto,
            p_telefono: telefono,
            p_acepta_terminos: aceptaTerminos,
            p_acepta_aviso_no_banco: aceptaNoBanco,
            p_escuela_inicial_id: escuelaId,
        })
        if (error) {
            console.error(error)
            return "No pudimos guardar tus datos. Probá de nuevo."
        }
        return null
    }

    return (
        <div className="flex flex-col gap-5 break-words">
            <Titulo texto="¡Ya casi!" />
            <Subtitulo texto={`Ingresá el código de ${LARGO} números que enviamos a ${correo}`} />

            {/* Hay un solo input, invisible, encima de los casilleros: así se puede pegar el código entero */}
            <div className="group relative">
                <div className="flex gap-2" aria-hidden="true">
                    {Array.from({ length: LARGO }, (_, i) => (
                        <div
                            key={i}
                            className={`flex h-14 min-w-0 flex-1 items-center justify-center rounded-md border-2 border-naranja font-display text-2xl font-semibold text-carbon ${i === Math.min(codigo.length, LARGO - 1) ? "group-focus-within:border-carbon" : ""}`}
                        >
                            {codigo[i]}
                        </div>
                    ))}
                </div>
                <input
                    className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                    aria-label={`Código de ${LARGO} números`}
                    type="text"
                    name="codigo"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    value={codigo}
                    onChange={(e) => setCodigo(e.target.value.replace(/\D/g, "").slice(0, LARGO))}
                />
            </div>

            <div className="flex flex-col gap-3">
                <Casilla
                    texto="Acepto los términos y condiciones"
                    checked={aceptaTerminos}
                    onChange={setAceptaTerminos} />
                <Casilla
                    texto="Comprendo que HoraLibre no es una entidad bancaria sino un reflejo de las transacciones entre el padre y la tienda."
                    checked={aceptaNoBanco}
                    onChange={setAceptaNoBanco} />
            </div>

            {error && <p role="alert" className="text-sm">{error}</p>}
            <BotonNext disabled={!completo || enviando} onClick={terminarRegistro} />
        </div>
    )
}
