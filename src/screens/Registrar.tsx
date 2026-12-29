import { Outlet, useLocation } from "react-router-dom"
import PieRegistro from "../components/registrar/PieRegistro"

function Circle({activo}:{activo:boolean}) {
    return (
        <div className="flex h-4 w-4 items-center justify-center rounded-full bg-crema">
            <div className={`h-4 w-4 rounded-full bg-carbon transition-transform duration-300 ${activo ? "scale-100" : "scale-0"}`} />
        </div>
    )
}

function Registrar() {
    const {pathname}=useLocation()
    return (
        <section className="flex min-h-dvh flex-col bg-naranja items-center gap-3 ">
            <div className="flex flex-col items-center gap-3 align-center m-auto w-[85%]
            ">
                <div className="bg-crema w-full p-9 m-auto rounded-xl">
                <Outlet />
            </div>
            <div className="flex gap-3">
                <Circle activo={pathname.endsWith("escuela")} />
                <Circle activo={pathname.endsWith("cuenta")}/>
                <Circle activo={pathname.endsWith("datos")}/>
            </div>
            </div>
            <PieRegistro />
        </section>
    )
}

export default Registrar 