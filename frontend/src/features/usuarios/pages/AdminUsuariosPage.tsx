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
import Button from '../../../shared/ui/Button'
import { useAuthStore } from '../../../store/authStore'
import type { UserPublic } from '../../auth/types/auth'
import { activarUsuario, desactivarUsuario, listarUsuarios } from '../api/usuarios'

const sinUsuarios: UserPublic[] = []

function AdminUsuariosPage() {
    const queryClient = useQueryClient()
    const usuarioSesion = useAuthStore((s) => s.usuario)
    const [sorting, setSorting] = useState<SortingState>([])
    const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 })

    const { data = sinUsuarios, isLoading, error } = useQuery({
        queryKey: ['usuarios'],
        queryFn: listarUsuarios,
    })

    const cambiarEstado = useMutation({
        mutationFn: (u: UserPublic) => (u.disabled ? activarUsuario(u.id) : desactivarUsuario(u.id)),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['usuarios'] }),
    })

    const columns: ColumnDef<UserPublic>[] = [
        { accessorKey: 'username', header: 'Usuario' },
        { accessorKey: 'full_name', header: 'Nombre' },
        { accessorKey: 'email', header: 'Email' },
        { accessorKey: 'role', header: 'Rol' },
        {
            accessorKey: 'disabled',
            header: 'Estado',
            cell: ({ getValue }) =>
                getValue<boolean>() ? (
                    <span className="text-red-600">Desactivado</span>
                ) : (
                    <span className="text-green-700">Activo</span>
                ),
        },
        {
            id: 'acciones',
            header: 'Acciones',
            enableSorting: false,
            cell: ({ row }) => {
                const u = row.original
                if (u.disabled) {
                    return (
                        <Button disabled={cambiarEstado.isPending} onClick={() => cambiarEstado.mutate(u)}>
                            Activar
                        </Button>
                    )
                }
                // El admin no puede desactivarse a sí mismo
                if (u.id === usuarioSesion?.id) return null
                return (
                    <Button variante="peligro" disabled={cambiarEstado.isPending} onClick={() => cambiarEstado.mutate(u)}>
                        Desactivar
                    </Button>
                )
            },
        },
    ]

    const table = useReactTable({
        data,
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
            <h2 className="text-2xl font-bold">Usuarios</h2>

            {cambiarEstado.error && <EstadoError mensaje={handleApiError(cambiarEstado.error)} />}

            {isLoading ? (
                <p className="text-gray-600">Cargando usuarios…</p>
            ) : error ? (
                <EstadoError mensaje={handleApiError(error)} />
            ) : data.length === 0 ? (
                <EstadoVacio mensaje="No hay usuarios." />
            ) : (
                <TablaDatos table={table} />
            )}
        </section>
    )
}

export default AdminUsuariosPage