import { Navigate, Outlet } from 'react-router-dom'
import type { Rol } from '../features/auth/types/auth'
import { useAuthStore } from '../store/authStore'

type ProtectedRouteProps = {
    rolesPermitidos?: Rol[]
}

function ProtectedRoute({ rolesPermitidos }: ProtectedRouteProps) {
    const usuario = useAuthStore((s) => s.usuario)
    const cargando = useAuthStore((s) => s.cargando)

    if (cargando) return <p className="text-gray-600">Verificando sesión…</p>
    if (!usuario) return <Navigate to="/login" replace />
    if (rolesPermitidos && !rolesPermitidos.includes(usuario.role)) {
        return <Navigate to="/unauthorized" replace />
    }
    return <Outlet />
}

export default ProtectedRoute