import { useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import { useCartStore } from '../../store/cartStore'
import Button from '../ui/Button'

function Navbar() {
  const usuario = useAuthStore((s) => s.usuario)
  const logout = useAuthStore((s) => s.logout)
  const cantidadCarrito = useCartStore((s) => s.items.reduce((acc, i) => acc + i.cantidad, 0))
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  const cerrarSesion = async () => {
    await logout()
    queryClient.clear()
    navigate('/login')
  }

  return (
    <nav className="flex flex-wrap items-center gap-4 bg-blue-600 px-6 py-3 text-white">
      <Link to="/" className="text-xl font-bold">
        Food Store
      </Link>
      <Link to="/">Catálogo</Link>
      <Link to="/carrito">Carrito ({cantidadCarrito})</Link>
      {usuario && <Link to="/mis-pedidos">Mis pedidos</Link>}
      {usuario?.role === 'admin' && (
        <>
          <Link to="/admin/resumen">Resumen</Link>
          <Link to="/admin/categorias">Categorías</Link>
          <Link to="/admin/productos">Productos</Link>
          <Link to="/admin/pedidos">Pedidos</Link>
          <Link to="/admin/usuarios">Usuarios</Link>
        </>
      )}
      <div className="ml-auto flex items-center gap-3">
        {usuario ? (
          <>
            <span className="text-sm">
              {usuario.full_name} ({usuario.role})
            </span>
            <Button variante="secundario" onClick={cerrarSesion}>
              Cerrar sesión
            </Button>
          </>
        ) : (
          <>
            <Link to="/login">Ingresar</Link>
            <Link to="/register">Registrarse</Link>
          </>
        )}
      </div>
    </nav>
  )
}

export default Navbar