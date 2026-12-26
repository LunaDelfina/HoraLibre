import { Outlet } from "react-router-dom"
import PieRegistro from "../components/registrar/PieRegistro"

function Circle({activo}:{activo:boolean}) {
    return (
        <div className="flex h-4 w-4 items-center justify-center rounded-full bg-crema">
            <div className={`h-2 w-2 rounded-full bg-naranja transition-transform duration-300 ${activo ? "scale-100" : "scale-0"}`} />
        </div>
    )
}

function Registrar() {
    return (
        <section className="flex min-h-dvh flex-col bg-naranja items-center gap-3">
            <div className="bg-crema w-[70%] p-9 mt-28">
                <Outlet />
            </div>
            <div className="flex gap-3">
                <Circle activo={true} />
                <Circle activo={false}/>
                <Circle activo={false}/>
            </div>
            <PieRegistro />
        </section>
    )
}

export default Registrar 