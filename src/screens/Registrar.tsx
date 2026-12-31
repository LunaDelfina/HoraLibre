import { Outlet, useLocation } from "react-router-dom"
import PieRegistro from "../components/registrar/PieRegistro"
import { useState } from "react"

import type { Escuela } from "../components/registrar/useRegistro"

function Circle({activo}:{activo:boolean}) {
    return (
        <div className="flex h-4 w-4 items-center justify-center rounded-full bg-crema">
            <div className={`h-4 w-4 rounded-full bg-carbon transition-transform duration-300 ${activo ? "scale-100" : "scale-0"}`} />
        </div>
    )
}

function Registrar() {
    const {pathname}=useLocation()
    const [escuela, setEscuela]= useState<Escuela|null>(null) 
    
    return (
        <section className="flex min-h-dvh flex-col bg-naranja items-center gap-3 ">
            <div className="flex flex-col items-center gap-3 align-center m-auto w-[85%]
            ">
                <div className="bg-crema w-full px-5 py-9 m-auto rounded-xl">
                <Outlet context={{escuela,setEscuela}} />
            </div>
            <div className="flex gap-3">
                <Circle activo={pathname.endsWith("escuela")} />
                <Circle activo={pathname.endsWith("cuenta")}/>
                <Circle activo={pathname.endsWith("codigo")}/>
            </div>
            </div>
            <PieRegistro />
        </section>
    )
}

export default Registrar 