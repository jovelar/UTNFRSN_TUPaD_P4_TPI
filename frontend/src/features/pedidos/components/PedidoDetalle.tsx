import BadgeEstado from '../../../shared/ui/BadgeEstado'
import type { Pedido } from '../types/pedido'

type PedidoDetalleProps = {
    pedido: Pedido
}

function PedidoDetalle({ pedido }: PedidoDetalleProps) {
    return (
        <div className="flex flex-col gap-2 text-sm">
            <div className="flex items-center gap-2">
                <span className="font-semibold">Pedido #{pedido.id}</span>
                <BadgeEstado estado={pedido.estado} />
            </div>
            <p>Fecha: {new Date(pedido.created_at).toLocaleString('es-AR')}</p>
            <p>Dirección: {pedido.direccion_entrega}</p>
            <p>Forma de pago: {pedido.forma_pago}</p>
            {pedido.notas && <p>Notas: {pedido.notas}</p>}
            <table className="mt-2 w-full text-left">
                <thead>
                    <tr className="border-b">
                        <th className="py-1">Producto</th>
                        <th className="py-1">Cant.</th>
                        <th className="py-1">Precio</th>
                        <th className="py-1">Subtotal</th>
                    </tr>
                </thead>
                <tbody>
                    {pedido.items.map((item) => (
                        <tr key={item.producto_id} className="border-b border-gray-100">
                            <td className="py-1">{item.nombre_producto}</td>
                            <td className="py-1">{item.cantidad}</td>
                            <td className="py-1">$ {item.precio_unitario.toFixed(2)}</td>
                            <td className="py-1">$ {item.subtotal.toFixed(2)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
            <p className="text-right text-base font-bold">Total: $ {pedido.total.toFixed(2)}</p>
        </div>
    )
}

export default PedidoDetalle