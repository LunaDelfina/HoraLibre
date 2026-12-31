import { useState } from "react"
import { useNavigate } from "react-router-dom"
import Titulo from "../common/Titulo"
import Subtitulo from "./Subtitulo"
import Campo from "../common/Campo"
import BotonNext from "./botonNext"


export default function PasoCuenta() {
    const navigate = useNavigate()
    const [nombre, setNombre] = useState("")
    const [apellido, setApellido] = useState("")
    const [correo, setCorreo] = useState("")
    const [contraseña, setContraseña] = useState("")
    const completo = [nombre, apellido, correo, contraseña].every((valor) => valor.trim() !== "")

    return (
        <div className="flex flex-col gap-2">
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
            <Campo id="contrasena"
                    label="Contraseña"
                    color="naranja"
                    type="password"
                    name="contrasena"
                    autoComplete="new-password"
                    value={contraseña}
                    onChange={(e) => setContraseña(e.target.value)} />
            <BotonNext disabled={!completo} onClick={() => navigate("/registro/datos")} />

        </div>
    )
}