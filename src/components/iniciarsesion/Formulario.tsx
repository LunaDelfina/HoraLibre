
import type { InputHTMLAttributes } from "react";
import { useNavigate } from "react-router-dom";
import Google from "../../assets/Logos/Google.svg"

type CampoProps = InputHTMLAttributes<HTMLInputElement> & {
    id: string;
    label: string;
};
function Campo({id, label, ...inputProps}:CampoProps){
    
    return(
        <fieldset className="min-w-0 rounded-md border-2 border-crema">
            <legend className="ml-4 px-2 text-sm font-bold text-crema">
                <label htmlFor={id}>{label}</label>
            </legend>
            <input 
            id={id}
            className="w-full bg-transparent px-6 pt-1 pb-3 outline-none text-crema" 
            {...inputProps}/>

        </fieldset>
    )

}

function BotonIngresar(){
    return(
        <button className="bg-carbon text-crema py-3 rounded font-display text-lg font-bold tracking-widest">Iniciar Sesión</button>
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
    
    const navigate=useNavigate();
    return (
        <form  className="flex flex-col gap-3"
        
        onSubmit={(e) => {
            e.preventDefault();
            navigate("/inicio")
        }}>
            <Campo id="usuario" label="Correo o número de teléfono"

            type="text"
            name="usuario"
            autoComplete="username"
            autoCapitalize="none"/>

            <div className="w-full flex flex-col gap-2 mb-4 ">
            <Campo id="contrasena" label="Contraseña"
            type="password"
            name="contrasena"
            autoComplete="current-password"/>
            
            <a className=" underline decoration-teal text-right text-crema text-sm" 
            href="">Olvidé mi contraseña</a>
            </div>

            <BotonIngresar />
            <BotonGoogle />
        </form>
    )
}

export default Formulario