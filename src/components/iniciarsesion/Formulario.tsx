
import { useState, type FormEvent } from "react"
import { useNavigate } from "react-router-dom"
import { supabase } from "../../lib/supabase"
import Google from "../../assets/Logos/Google.svg"
import Campo from "../common/Campo"

function BotonIngresar({ disabled }: { disabled: boolean }){
    return(
        <button type="submit" disabled={disabled} className="disabled:opacity-60 bg-carbon text-crema py-3 rounded font-display text-lg font-bold tracking-widest">Iniciar Sesión</button>
    )
}

function BotonGoogle(){
    return(
        <button type="button"
        className="bg-white rounded flex items-center justify-center gap-3 border border-grisclaro py-3 text-sm font-bold text-carbon active:opacity-90">
            <img src={Google}/>
            Ingresar con Google
        </button>
    )
}

function Formulario() {
    const navigate = useNavigate()
    const [correo, setCorreo] = useState("")
    const [contrasena, setContrasena] = useState("")
    const [error, setError] = useState("")
    const [enviando, setEnviando] = useState(false)

    async function iniciarSesion(e: FormEvent) {
        e.preventDefault()
        if (enviando) return
        setError("")
        setEnviando(true)
        const { error } = await supabase.auth.signInWithPassword({
            email: correo.trim(),
            password: contrasena,
        })
        setEnviando(false)
        if (error) {
            setError(error.code === "invalid_credentials"
                ? "El correo o la contraseña no coinciden."
                : "No pudimos iniciar sesión. Probá de nuevo.")
            return
        }
        navigate("/inicio", { replace: true })
    }

    return (
        <form  className="flex flex-col gap-3"
        
        onSubmit={iniciarSesion}>
            <Campo color="blanco" id="usuario" label="Correo electrónico"
            type="email"
            name="usuario"
            autoComplete="username"
            autoCapitalize="none"
            required
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}/>

            <div className="w-full flex flex-col gap-2 mb-4 ">
            <Campo color="blanco" id="contrasena" label="Contraseña"
            type="password"
            name="contrasena"
            autoComplete="current-password"
            required
            value={contrasena}
            onChange={(e) => setContrasena(e.target.value)}/>
            
            <a className=" underline decoration-teal text-right text-crema text-sm" 
            href="">Olvidé mi contraseña</a>
            </div>

            {error && <p role="alert" className="text-sm text-crema">{error}</p>}
            <BotonIngresar disabled={enviando} />
            <BotonGoogle />
        </form>
    )
}

export default Formulario