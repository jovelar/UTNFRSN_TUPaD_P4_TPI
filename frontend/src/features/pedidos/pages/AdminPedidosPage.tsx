import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
    getCoreRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    useReactTable,
    type ColumnDef,
    type SortingState,
} from '@tanstack/react-table'
import { handleApiError } from '../../../shared/api/handleApiError'
import EstadoError from '../../../shared/components/EstadoError'
import EstadoVacio from '../../../shared/components/EstadoVacio'
import TablaDatos from '../../../shared/components/TablaDatos'
import BadgeEstado from '../../../shared/ui/BadgeEstado'
import Button from '../../../shared/ui/Button'
import Modal from '../../../shared/ui/Modal'
import { cambiarEstadoPedido, listarPedidos } from '../api/pedidos'
import PedidoDetalle from '../components/PedidoDetalle'
import type { EstadoPedido, Pedido } from '../types/pedido'

// Misma máquina de estados que el backend (RN-02)
const TRANSICIONES: Record<EstadoPedido, EstadoPedido[]> = {
    PENDIENTE: ['EN_PREPARACION', 'CANCELADO'],
    EN_PREPARACION: ['ENTREGADO', 'CANCELADO'],
    ENTREGADO: [],
    CANCELADO: [],
}

const ESTADOS: EstadoPedido[] = ['PENDIENTE', 'EN_PREPARACION', 'ENTREGADO', 'CANCELADO']

const sinPedidos: Pedido[] = []

function AdminPedidosPage() {
    const queryClient = useQueryClient()
    const [estado, setEstado] = useState<EstadoPedido | undefined>(undefined)
    const [detalle, setDetalle] = useState<Pedido | null>(null)
    const [sorting, setSorting] = useState<SortingState>([])
    const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 })

    const filtros = { skip: 0, limit: 100, estado }
    const pedidos = useQuery({
        queryKey: ['pedidos', 'admin', filtros],
        queryFn: () => listarPedidos(filtros),
    })

    const cambiarEstado = useMutation({
        mutationFn: ({ id, nuevo }: { id: number; nuevo: EstadoPedido }) => cambiarEstadoPedido(id, nuevo),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: ['pedidos'] })
            void queryClient.invalidateQueries({ queryKey: ['productos'] })
        },
    })

    const columns: ColumnDef<Pedido>[] = [
        { accessorKey: 'id', header: 'ID' },
        { accessorKey: 'usuario_id', header: 'Usuario' },
        {
            accessorKey: 'created_at',
            header: 'Fecha',
            cell: ({ getValue }) => new Date(getValue<string>()).toLocaleString('es-AR'),
        },
        {
            accessorKey: 'total',
            header: 'Total',
            cell: ({ getValue }) => `$ ${getValue<number>().toFixed(2)}`,
        },
        {
            accessorKey: 'estado',
            header: 'Estado',
            cell: ({ getValue }) => <BadgeEstado estado={getValue<EstadoPedido>()} />,
        },
        {
            id: 'acciones',
            header: 'Acciones',
            enableSorting: false,
            cell: ({ row }) => (
                <div className="flex flex-wrap gap-2">
                    <Button variante="secundario" onClick={() => setDetalle(row.original)}>
                        Ver
                    </Button>
                    {TRANSICIONES[row.original.estado].map((nuevo) => (
                        <Button
                            key={nuevo}
                            variante={nuevo === 'CANCELADO' ? 'peligro' : 'primario'}
                            disabled={cambiarEstado.isPending}
                            onClick={() => cambiarEstado.mutate({ id: row.original.id, nuevo })}
                        >
                            {nuevo === 'CANCELADO' ? 'Cancelar' : `Pasar a ${nuevo.replace('_', ' ')}`}
                        </Button>
                    ))}
                </div>
            ),
        },
    ]

    const table = useReactTable({
        data: pedidos.data?.items ?? sinPedidos,
        columns,
        state: { sorting, pagination },
        onSortingChange: setSorting,
        onPaginationChange: setPagination,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
    })

    return (
        <section className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">Pedidos</h2>
                <select
                    value={estado ?? ''}
                    onChange={(e) => setEstado(e.target.value ? (e.target.value as EstadoPedido) : undefined)}
                    className="rounded border border-gray-300 px-3 py-2"
                >
                    <option value="">Todos los estados</option>
                    {ESTADOS.map((e) => (
                        <option key={e} value={e}>
                            {e.replace('_', ' ')}
                        </option>
                    ))}
                </select>
            </div>

            {cambiarEstado.error && <EstadoError mensaje={handleApiError(cambiarEstado.error)} />}

            {pedidos.isLoading ? (
                <p className="text-gray-600">Cargando pedidos…</p>
            ) : pedidos.isError ? (
                <EstadoError mensaje={handleApiError(pedidos.error)} />
            ) : pedidos.data?.items.length === 0 ? (
                <EstadoVacio mensaje="No hay pedidos." />
            ) : (
                <TablaDatos table={table} />
            )}

            <Modal abierto={detalle !== null} titulo="Detalle del pedido" onCerrar={() => setDetalle(null)}>
                {detalle && <PedidoDetalle pedido={detalle} />}
            </Modal>
        </section>
    )
}

export default AdminPedidosPage