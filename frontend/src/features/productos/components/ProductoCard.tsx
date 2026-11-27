
import Button from '../../../shared/ui/Button'
import Card from '../../../shared/ui/Card'
import { useCartStore } from '../../../store/cartStore'
import type { Producto } from '../types/producto'

type ProductoCardProps = {
    producto: Producto
}

function ProductoCard({ producto }: ProductoCardProps) {
    const agregar = useCartStore((s) => s.agregar)

    const sinStock = producto.stock === 0 || !producto.disponible

    return (
        <Card className="flex flex-col gap-2">
            {producto.imagen_url ? (
                <img src={producto.imagen_url} alt={producto.nombre} className="h-32 w-full rounded object-cover" />
            ) : (
                <div className="flex h-32 items-center justify-center rounded bg-gray-100 text-sm text-gray-400">
                    Sin imagen
                </div>
            )}
            <span className="text-xs text-gray-500">{producto.categoria.nombre}</span>
            <h3 className="font-semibold">{producto.nombre}</h3>
            {producto.descripcion && <p className="text-sm text-gray-600">{producto.descripcion}</p>}
            <div className="mt-auto flex items-center justify-between">
                <span className="text-lg font-bold">$ {producto.precio_base.toFixed(2)}</span>
                <span className="text-xs text-gray-500">Stock: {producto.stock}</span>
            </div>
            <Button
                disabled={sinStock}
                onClick={() => {
                    agregar({
                        producto_id: producto.id,
                        nombre: producto.nombre,
                        precio_unitario: producto.precio_base,
                    })
                    alert('Producto agregado al carrito')
                }}
            >
                {sinStock ? 'No disponible' : 'Agregar al carrito'}
            </Button>

        </Card>
    )
}

export default ProductoCard