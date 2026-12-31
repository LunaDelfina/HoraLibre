import { useOutletContext } from "react-router-dom";

export type Escuela ={
    id:string;
    nombre:string;
    localidad:string;
}
// Lo que PasoCuenta le pasa a PasoCodigo al navegar
export type DatosRegistro = {
    correo: string
    nombreCompleto: string
    telefono: string
    escuelaId: string
}
type RegistroContext={
    escuela: Escuela | null
    setEscuela:(escuela:Escuela|null)=>void
}

export const useRegistro=()=>useOutletContext<RegistroContext>()