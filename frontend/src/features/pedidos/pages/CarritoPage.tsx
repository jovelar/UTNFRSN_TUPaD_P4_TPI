import { Link, useNavigate } from 'react-router-dom'
import EstadoVacio from '../../../shared/components/EstadoVacio'
import Button from '../../../shared/ui/Button'
import Card from '../../../shared/ui/Card'
import { useCartStore } from '../../../store/cartStore'

function CarritoPage() {
    const items = useCartStore((s) => s.items)
    const quitar = useCartStore((s) => s.quitar)
    const cambiarCantidad = useCartStore((s) => s.cambiarCantidad)
    const vaciar = useCartStore((s) => s.vaciar)
    const total = useCartStore((s) => s.total)
    const navigate = useNavigate()

    if (items.length === 0) {
        return (
            <section className="flex flex-col gap-4">
                <h2 className="text-2xl font-bold">Carrito</h2>
                <EstadoVacio mensaje="El carrito está vacío." />
                <Link to="/" className="text-blue-600 hover:underline">
                    Ir al catálogo
                </Link>
            </section>
        )
    }

    return (
        <section className="flex flex-col gap-4">
            <h2 className="text-2xl font-bold">Carrito</h2>

            <Card>
                <table className="w-full text-left text-sm">
                    <thead>
                        <tr className="border-b">
                            <th className="py-2">Producto</th>
                            <th className="py-2">Precio</th>
                            <th className="py-2">Cantidad</th>
                            <th className="py-2">Subtotal</th>
                            <th className="py-2" />
                        </tr>
                    </thead>
                    <tbody>
                        {items.map((item) => (
                            <tr key={item.producto_id} className="border-b border-gray-100">
                                <td className="py-2">{item.nombre}</td>
                                <td className="py-2">$ {item.precio_unitario.toFixed(2)}</td>
                                <td className="py-2">
                                    <input
                                        type="number"
                                        min={1}
                                        value={item.cantidad}
                                        onChange={(e) => cambiarCantidad(item.producto_id, Number(e.target.value))}
                                        className="w-20 rounded border border-gray-300 px-2 py-1"
                                    />
                                </td>
                                <td className="py-2">$ {(item.precio_unitario * item.cantidad).toFixed(2)}</td>
                                <td className="py-2 text-right">
                                    <Button variante="peligro" onClick={() => quitar(item.producto_id)}>
                                        Quitar
                                    </Button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                <p className="mt-4 text-right text-lg font-bold">Total: $ {total().toFixed(2)}</p>
            </Card>

            <div className="flex justify-end gap-3">
                <Button variante="secundario" onClick={vaciar}>
                    Vaciar carrito
                </Button>
                <Button onClick={() => navigate('/checkout')}>Confirmar pedido</Button>
            </div>
        </section>
    )
}

export default CarritoPage