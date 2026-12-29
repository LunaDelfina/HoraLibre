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
    return (
        <div className="flex flex-col gap-2">
            <Titulo texto="¡Perfectooo!" />
            <Subtitulo texto="Tu escuela eligió Hora Libre, vamos a crearte una cuenta" />
            <div className="flex gap-3">
                <Campo id="nombre"
                    label="Nombre"
                    color="naranja"
                    type="text"
                    autoComplete="on"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)} />

                <Campo id="apellido"
                    label="Apellido"
                    color="naranja"
                    type="text"
                    autoComplete="on"
                    value={apellido}
                    onChange={(e) => setApellido(e.target.value)} />

            </div>
            <Campo id="correo"
                    label="Correo electronico"
                    color="naranja"
                    type="text"
                    autoComplete="on"
                    value={correo}
                    onChange={(e) => setCorreo(e.target.value)} />
            <Campo id="contrasena"
                    label="Contraseña"
                    color="naranja"
                    type="text"
                    autoComplete="on"
                    value={contraseña}
                    onChange={(e) => setContraseña(e.target.value)} />
            <BotonNext 
                         disabled={contraseña.trim()===""}
                            onClick={()=>navigate("/registro/datos")}
                         />

        </div>
    )
}