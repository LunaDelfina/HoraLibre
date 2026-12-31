import { Link } from "react-router-dom"
import FondoMascota from "../components/home/FondoMascota"
import Formulario from "../components/iniciarsesion/Formulario"


function IniciarSesion() {
    return (
        <section className="flex min-h-dvh flex-col bg-naranja">
            <FondoMascota />
            <div className="px-8 pt-16">
                <Formulario />
            </div>
            <div className="mt-auto px-8 pt-8 pb-[calc(2rem+env(safe-area-inset-bottom))] text-center text-sm font-light text-crema">
                <p>¿No tenés cuenta? ¡No hay problema!</p>
                <p>
                    Vamos a{" "}
                    <Link to="/registro" className="font-bold underline decoration-teal decoration-2 underline-offset-2">
                        registrarte
                    </Link>
                </p>
            </div>
        </section>

    )

}

export default IniciarSesion