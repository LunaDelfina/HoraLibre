import { useEffect, useState } from "react"
import { Navigate, Outlet } from "react-router-dom"
import type { Session } from "@supabase/supabase-js"
import { supabase } from "../../lib/supabase"

export default function RutaProtegida() {
    // undefined: todavía no sabemos si hay sesión
    const [session, setSession] = useState<Session | null | undefined>(undefined)

    useEffect(() => {
        // Avisa la sesión guardada al suscribirse, y después cada vez que cambia
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_evento, session) => {
            setSession(session)
        })
        return () => subscription.unsubscribe()
    }, [])

    if (session === undefined) return null
    if (!session) return <Navigate to="/" replace />
    return <Outlet />
}
