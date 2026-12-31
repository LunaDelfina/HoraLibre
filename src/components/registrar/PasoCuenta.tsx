import { useState, type FormEvent } from "react"
import { useNavigate, Navigate } from "react-router-dom"
import Titulo from "../common/Titulo"
import Subtitulo from "./Subtitulo"
import Campo from "../common/Campo"
import BotonNext from "./botonNext"
import { useRegistro, type DatosRegistro } from "./useRegistro"
import { supabase } from "../../lib/supabase"

export default function PasoCuenta() {
    const navigate = useNavigate()
    const [nombre, setNombre] = useState("")
    const [apellido, setApellido] = useState("")
    const [correo, setCorreo] = useState("")
    const [telefono, setTelefono] = useState("")
    const [contraseña, setContraseña] = useState("")
    const completo = [nombre, apellido, correo, telefono, contraseña].every((valor) => valor.trim() !== "")

    const {escuela} =useRegistro()
    const [error,setError]=useState("")
    const [enviando,setEnviando]=useState(false)

async function crearCuenta(e:FormEvent) {
    e.preventDefault()
    if (enviando || !escuela) return
    setError("")
    // El mismo límite que valida completar_perfil en la base
    const digitos = telefono.replace(/\D/g, "").length
    if (digitos < 8 || digitos > 15) {
        setError("Revisá el teléfono: tiene que tener entre 8 y 15 números.")
        return
    }
    const nombreCompleto = `${nombre.trim()} ${apellido.trim()}`
    setEnviando(true)
    const {error}=await supabase.auth.signUp({
        email:correo.trim(),
        password:contraseña,
        options:{data:{full_name: nombreCompleto}},
    })
    setEnviando(false)
    if (error) {
        setError(error.code === "user_already_exists"
      ? "Ese correo ya tiene una cuenta. Probá iniciar sesión."
      : "No pudimos crear la cuenta. Probá de nuevo.")
    return
    }
    navigate("/registro/codigo", {
        state: { correo: correo.trim(), nombreCompleto, telefono: telefono.trim(), escuelaId: escuela.id } satisfies DatosRegistro,
    })
}
    if (!escuela) return <Navigate to="/registro/escuela" replace />
    return ( 
        <form onSubmit={crearCuenta} className="flex flex-col gap-2">
            <Titulo texto="¡Perfectooo!" />
            <Subtitulo texto="Tu escuela eligió Hora Libre, vamos a crearte una cuenta" />
            <div className="flex gap-3">
                <Campo id="nombre"
                    label="Nombre"
                    color="naranja"
                    type="text"
                    name="nombre"
                    autoComplete="given-name"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)} />

                <Campo id="apellido"
                    label="Apellido"
                    color="naranja"
                    type="text"
                    name="apellido"
                    autoComplete="family-name"
                    value={apellido}
                    onChange={(e) => setApellido(e.target.value)} />

            </div>
            <Campo id="correo"
                    label="Correo electrónico"
                    color="naranja"
                    type="email"
                    name="correo"
                    autoComplete="email"
                    value={correo}
                    onChange={(e) => setCorreo(e.target.value)} />
            <Campo id="telefono"
                    label="Teléfono"
                    color="naranja"
                    type="tel"
                    name="telefono"
                    autoComplete="tel"
                    value={telefono}
                    onChange={(e) => setTelefono(e.target.value)} />
            <Campo id="contrasena"
                    label="Contraseña"
                    color="naranja"
                    type="password"
                    name="contrasena"
                    autoComplete="new-password"
                    value={contraseña}
                    minLength={8}
                    onChange={(e) => setContraseña(e.target.value)} />
            {error && <p role="alert" className="text-sm">{error}</p>}
            <BotonNext disabled={!completo || enviando} type="submit" />

        </form>
    )
}