import { useState } from "react"
import { useNavigate } from "react-router-dom"
import Titulo from "../common/Titulo"
import Subtitulo from "./Subtitulo"
import Campo from "../common/Campo"
import BotonNext from "./botonNext"


export default function PasoEscuela() {
const [escuela,setEscuela]=useState("")
const navigate=useNavigate()

    return (
        <div className="flex flex-col gap-3">
            <Titulo texto="¡Bienvenido!" />
            <Subtitulo texto="Un gusto verte por aquí, comencemos a conocernos." />
            <Campo id="escuela"
            label="Busca tu escuela"
             color="naranja"
             type="search"
             autoComplete="off"
             value={escuela}
             onChange={(e)=>setEscuela(e.target.value)} />
             <BotonNext 
             disabled={escuela.trim()===""}
                onClick={()=>navigate("/registro/cuenta")}
             />
        </div>
    )
}