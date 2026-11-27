import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useForm } from '@tanstack/react-form'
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
import Input from '../../../shared/ui/Input'
import Modal from '../../../shared/ui/Modal'
import { actualizarCategoria, crearCategoria, eliminarCategoria, listarCategorias } from '../api/categorias'
import type { Categoria, CategoriaCreate } from '../types/categoria'

const sinCategorias: Categoria[] = []

function AdminCategoriasPage() {
    const queryClient = useQueryClient()
    const [modalAbierto, setModalAbierto] = useState(false)
    const [editando, setEditando] = useState<Categoria | null>(null)
    const [sorting, setSorting] = useState<SortingState>([])
    const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 })

    const { data = sinCategorias, isLoading, error } = useQuery({
        queryKey: ['categorias'],
        queryFn: listarCategorias,
    })

    const invalidar = () => queryClient.invalidateQueries({ queryKey: ['categorias'] })

    const guardar = useMutation({
        mutationFn: (datos: CategoriaCreate) =>
            editando ? actualizarCategoria(editando.id, datos) : crearCategoria(datos),
        onSuccess: invalidar,
    })

    const eliminar = useMutation({ mutationFn: eliminarCategoria, onSuccess: invalidar })

    const form = useForm({
        defaultValues: { nombre: '', descripcion: '' },
        onSubmit: async ({ value }) => {
            try {
                await guardar.mutateAsync({ nombre: value.nombre, descripcion: value.descripcion || null })
                setModalAbierto(false)
            } catch {
                // El error queda en la mutación y se muestra en el modal
            }
        },
    })

    const abrir = (categoria: Categoria | null) => {
        setEditando(categoria)
        form.reset({ nombre: categoria?.nombre ?? '', descripcion: categoria?.descripcion ?? '' }, { keepDefaultValues: true })
        guardar.reset()
        setModalAbierto(true)
    }

    const columns: ColumnDef<Categoria>[] = [
        { accessorKey: 'id', header: 'ID' },
        { accessorKey: 'nombre', header: 'Nombre' },
        { accessorKey: 'descripcion', header: 'Descripción' },
        {
            id: 'acciones',
            header: 'Acciones',
            enableSorting: false,
            cell: ({ row }) => (
                <div className="flex gap-2">
                    <Button variante="secundario" onClick={() => abrir(row.original)}>
                        Editar
                    </Button>
                    <Button
                        variante="peligro"
                        onClick={() => {
                            if (window.confirm(`¿Dar de baja la categoría "${row.original.nombre}"?`)) {
                                eliminar.mutate(row.original.id)
                            }
                        }}
                    >
                        Eliminar
                    </Button>
                </div>
            ),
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
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">Categorías</h2>
                <Button onClick={() => abrir(null)}>Nueva categoría</Button>
            </div>

            {eliminar.error && <EstadoError mensaje={handleApiError(eliminar.error)} />}

            {isLoading ? (
                <p className="text-gray-600">Cargando categorías…</p>
            ) : error ? (
                <EstadoError mensaje={handleApiError(error)} />
            ) : data.length === 0 ? (
                <EstadoVacio mensaje="No hay categorías cargadas." />
            ) : (
                <TablaDatos table={table} />
            )}

            <Modal
                abierto={modalAbierto}
                titulo={editando ? 'Editar categoría' : 'Nueva categoría'}
                onCerrar={() => setModalAbierto(false)}
            >
                <form
                    onSubmit={(e) => {
                        e.preventDefault()
                        void form.handleSubmit()
                    }}
                    className="flex flex-col gap-4"
                >
                    <form.Field
                        name="nombre"
                        validators={{
                            onChange: ({ value }) =>
                                value.trim().length < 2 || value.length > 100 ? 'Entre 2 y 100 caracteres' : undefined,
                        }}
                    >
                        {(field) => (
                            <Input
                                label="Nombre"
                                value={field.state.value}
                                onBlur={field.handleBlur}
                                onChange={(e) => field.handleChange(e.target.value)}
                                error={field.state.meta.errors.join(', ')}
                            />
                        )}
                    </form.Field>

                    <form.Field name="descripcion">
                        {(field) => (
                            <Input
                                label="Descripción"
                                value={field.state.value}
                                onBlur={field.handleBlur}
                                onChange={(e) => field.handleChange(e.target.value)}
                            />
                        )}
                    </form.Field>

                    {guardar.error && <EstadoError mensaje={handleApiError(guardar.error)} />}

                    <div className="flex justify-end gap-2">
                        <Button variante="secundario" onClick={() => setModalAbierto(false)}>
                            Cancelar
                        </Button>
                        <form.Subscribe selector={(s) => [s.canSubmit, s.isSubmitting] as const}>
                            {([puedeEnviar, enviando]) => (
                                <Button type="submit" disabled={!puedeEnviar || enviando}>
                                    Guardar
                                </Button>
                            )}
                        </form.Subscribe>
                    </div>
                </form>
            </Modal>
        </section>
    )
}

export default AdminCategoriasPage