import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { handleApiError } from '../../../shared/api/handleApiError'
import EstadoError from '../../../shared/components/EstadoError'
import EstadoVacio from '../../../shared/components/EstadoVacio'
import Paginacion from '../../../shared/components/Paginacion'
import BadgeEstado from '../../../shared/ui/BadgeEstado'
import Button from '../../../shared/ui/Button'
import Card from '../../../shared/ui/Card'
import { cancelarPedido, listarPedidos } from '../api/pedidos'
import PedidoDetalle from '../components/PedidoDetalle'

const LIMITE = 10

function MisPedidosPage() {
    const [pagina, setPagina] = useState(0)
    const [abiertoId, setAbiertoId] = useState<number | null>(null)
    const queryClient = useQueryClient()

    const filtros = { skip: pagina * LIMITE, limit: LIMITE }
    const pedidos = useQuery({
        queryKey: ['pedidos', 'mis-pedidos', filtros],
        queryFn: () => listarPedidos(filtros),
    })

    const cancelar = useMutation({
        mutationFn: cancelarPedido,
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: ['pedidos'] })
            void queryClient.invalidateQueries({ queryKey: ['productos'] })
        },
    })

    const totalPaginas = Math.ceil((pedidos.data?.total ?? 0) / LIMITE)

    return (
        <section className="flex flex-col gap-4">
            <h2 className="text-2xl font-bold">Mis pedidos</h2>

            {cancelar.error && <EstadoError mensaje={handleApiError(cancelar.error)} />}

            {pedidos.isLoading ? (
                <p className="text-gray-600">Cargando pedidos…</p>
            ) : pedidos.isError ? (
                <EstadoError mensaje={handleApiError(pedidos.error)} />
            ) : pedidos.data?.items.length === 0 ? (
                <EstadoVacio mensaje="Todavía no hiciste pedidos." />
            ) : (
                pedidos.data?.items.map((p) => (
                    <Card key={p.id} className="flex flex-col gap-3">
                        <div className="flex flex-wrap items-center gap-3">
                            <span className="font-semibold">Pedido #{p.id}</span>
                            <BadgeEstado estado={p.estado} />
                            <span className="text-sm text-gray-600">
                                {new Date(p.created_at).toLocaleString('es-AR')}
                            </span>
                            <span className="ml-auto font-bold">$ {p.total.toFixed(2)}</span>
                        </div>
                        <div className="flex gap-2">
                            <Button variante="secundario" onClick={() => setAbiertoId(abiertoId === p.id ? null : p.id)}>
                                {abiertoId === p.id ? 'Ocultar detalle' : 'Ver detalle'}
                            </Button>
                            {p.estado === 'PENDIENTE' && (
                                <Button
                                    variante="peligro"
                                    disabled={cancelar.isPending}
                                    onClick={() => {
                                        if (window.confirm(`¿Cancelar el pedido #${p.id}?`)) cancelar.mutate(p.id)
                                    }}
                                >
                                    Cancelar
                                </Button>
                            )}
                        </div>
                        {abiertoId === p.id && <PedidoDetalle pedido={p} />}
                    </Card>
                ))
            )}

            <Paginacion pagina={pagina} totalPaginas={totalPaginas} onCambiar={setPagina} />
        </section>
    )
}

export default MisPedidosPage