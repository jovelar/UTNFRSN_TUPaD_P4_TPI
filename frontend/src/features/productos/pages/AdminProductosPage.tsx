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
import { listarCategorias } from '../../categorias/api/categorias'
import {
    actualizarProducto,
    actualizarStock,
    crearProducto,
    eliminarProducto,
    listarProductos,
} from '../api/productos'
import type { Producto, ProductoCreate } from '../types/producto'

const sinProductos: Producto[] = []

const valoresVacios = {
    nombre: '',
    descripcion: '',
    precio_base: 0,
    imagen_url: '',
    stock: 0,
    disponible: true,
    categoria_id: 0,
}

function AdminProductosPage() {
    const queryClient = useQueryClient()
    const [modalAbierto, setModalAbierto] = useState(false)
    const [editando, setEditando] = useState<Producto | null>(null)
    const [productoStock, setProductoStock] = useState<Producto | null>(null)
    const [sorting, setSorting] = useState<SortingState>([])
    const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 })

    // El panel pide hasta 100 productos y pagina del lado del cliente
    const productos = useQuery({
        queryKey: ['productos', 'admin'],
        queryFn: () => listarProductos({ skip: 0, limit: 100 }),
    })
    const categorias = useQuery({ queryKey: ['categorias'], queryFn: listarCategorias })

    const invalidar = () => queryClient.invalidateQueries({ queryKey: ['productos'] })

    const guardar = useMutation({
        mutationFn: (datos: ProductoCreate) =>
            editando ? actualizarProducto(editando.id, datos) : crearProducto(datos),
        onSuccess: invalidar,
    })

    const guardarStock = useMutation({
        mutationFn: ({ id, stock, disponible }: { id: number; stock: number; disponible: boolean }) =>
            actualizarStock(id, { stock, disponible }),
        onSuccess: invalidar,
    })

    const eliminar = useMutation({ mutationFn: eliminarProducto, onSuccess: invalidar })

    const form = useForm({
        defaultValues: valoresVacios,
        onSubmit: async ({ value }) => {
            try {
                await guardar.mutateAsync({
                    ...value,
                    descripcion: value.descripcion || null,
                    imagen_url: value.imagen_url || null,
                })
                setModalAbierto(false)
            } catch {
                // El error queda en la mutación y se muestra en el modal
            }
        },
    })

    const formStock = useForm({
        defaultValues: { stock: 0, disponible: true },
        onSubmit: async ({ value }) => {
            if (!productoStock) return
            try {
                await guardarStock.mutateAsync({ id: productoStock.id, ...value })
                setProductoStock(null)
            } catch {
                // El error queda en la mutación y se muestra en el modal
            }
        },
    })

    const abrir = (producto: Producto | null) => {
        setEditando(producto)
        form.reset(
            producto
                ? {
                    nombre: producto.nombre,
                    descripcion: producto.descripcion ?? '',
                    precio_base: producto.precio_base,
                    imagen_url: producto.imagen_url ?? '',
                    stock: producto.stock,
                    disponible: producto.disponible,
                    categoria_id: producto.categoria_id,
                }
                : valoresVacios,
            { keepDefaultValues: true },
        )
        guardar.reset()
        setModalAbierto(true)
    }

    const abrirStock = (producto: Producto) => {
        setProductoStock(producto)
        formStock.reset({ stock: producto.stock, disponible: producto.disponible }, { keepDefaultValues: true })
        guardarStock.reset()
    }

    const columns: ColumnDef<Producto>[] = [
        { accessorKey: 'id', header: 'ID' },
        { accessorKey: 'nombre', header: 'Nombre' },
        { id: 'categoria', header: 'Categoría', accessorFn: (p) => p.categoria.nombre },
        {
            accessorKey: 'precio_base',
            header: 'Precio',
            cell: ({ getValue }) => `$ ${getValue<number>().toFixed(2)}`,
        },
        { accessorKey: 'stock', header: 'Stock' },
        {
            accessorKey: 'disponible',
            header: 'Disponible',
            cell: ({ getValue }) => (getValue<boolean>() ? 'Sí' : 'No'),
        },
        {
            id: 'acciones',
            header: 'Acciones',
            enableSorting: false,
            cell: ({ row }) => (
                <div className="flex gap-2">
                    <Button variante="secundario" onClick={() => abrir(row.original)}>
                        Editar
                    </Button>
                    <Button variante="secundario" onClick={() => abrirStock(row.original)}>
                        Stock
                    </Button>
                    <Button
                        variante="peligro"
                        onClick={() => {
                            if (window.confirm(`¿Dar de baja el producto "${row.original.nombre}"?`)) {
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
        data: productos.data?.items ?? sinProductos,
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
                <h2 className="text-2xl font-bold">Productos</h2>
                <Button onClick={() => abrir(null)}>Nuevo producto</Button>
            </div>

            {eliminar.error && <EstadoError mensaje={handleApiError(eliminar.error)} />}

            {productos.isLoading ? (
                <p className="text-gray-600">Cargando productos…</p>
            ) : productos.isError ? (
                <EstadoError mensaje={handleApiError(productos.error)} />
            ) : productos.data?.items.length === 0 ? (
                <EstadoVacio mensaje="No hay productos cargados." />
            ) : (
                <TablaDatos table={table} />
            )}

            <Modal
                abierto={modalAbierto}
                titulo={editando ? 'Editar producto' : 'Nuevo producto'}
                onCerrar={() => setModalAbierto(false)}
            >
                <form
                    onSubmit={(e) => {
                        e.preventDefault()
                        void form.handleSubmit()
                    }}
                    className="flex flex-col gap-3"
                >
                    <form.Field
                        name="nombre"
                        validators={{ onChange: ({ value }) => (value.trim() ? undefined : 'Campo obligatorio') }}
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

                    <form.Field
                        name="categoria_id"
                        validators={{ onChange: ({ value }) => (value > 0 ? undefined : 'Elegí una categoría') }}
                    >
                        {(field) => (
                            <label className="block text-sm">
                                Categoría
                                <select
                                    value={field.state.value}
                                    onChange={(e) => field.handleChange(Number(e.target.value))}
                                    className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
                                >
                                    <option value={0}>Seleccionar…</option>
                                    {categorias.data?.map((c) => (
                                        <option key={c.id} value={c.id}>
                                            {c.nombre}
                                        </option>
                                    ))}
                                </select>
                                {field.state.meta.errors.length > 0 && (
                                    <span className="mt-1 block text-xs text-red-600">
                                        {field.state.meta.errors.join(', ')}
                                    </span>
                                )}
                            </label>
                        )}
                    </form.Field>

                    <form.Field
                        name="precio_base"
                        validators={{ onChange: ({ value }) => (value >= 0 ? undefined : 'No puede ser negativo') }}
                    >
                        {(field) => (
                            <Input
                                label="Precio"
                                type="number"
                                min={0}
                                step="0.01"
                                value={field.state.value}
                                onBlur={field.handleBlur}
                                onChange={(e) => field.handleChange(Number(e.target.value))}
                                error={field.state.meta.errors.join(', ')}
                            />
                        )}
                    </form.Field>

                    <form.Field
                        name="stock"
                        validators={{ onChange: ({ value }) => (value >= 0 ? undefined : 'No puede ser negativo') }}
                    >
                        {(field) => (
                            <Input
                                label="Stock"
                                type="number"
                                min={0}
                                value={field.state.value}
                                onBlur={field.handleBlur}
                                onChange={(e) => field.handleChange(Number(e.target.value))}
                                error={field.state.meta.errors.join(', ')}
                            />
                        )}
                    </form.Field>

                    <form.Field name="imagen_url">
                        {(field) => (
                            <Input
                                label="URL de imagen (opcional)"
                                value={field.state.value}
                                onBlur={field.handleBlur}
                                onChange={(e) => field.handleChange(e.target.value)}
                            />
                        )}
                    </form.Field>

                    <form.Field name="disponible">
                        {(field) => (
                            <label className="flex items-center gap-2 text-sm">
                                <input
                                    type="checkbox"
                                    checked={field.state.value}
                                    onChange={(e) => field.handleChange(e.target.checked)}
                                />
                                Disponible
                            </label>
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

            <Modal
                abierto={productoStock !== null}
                titulo={`Stock de ${productoStock?.nombre ?? ''}`}
                onCerrar={() => setProductoStock(null)}
            >
                <form
                    onSubmit={(e) => {
                        e.preventDefault()
                        void formStock.handleSubmit()
                    }}
                    className="flex flex-col gap-3"
                >
                    <formStock.Field
                        name="stock"
                        validators={{ onChange: ({ value }) => (value >= 0 ? undefined : 'No puede ser negativo') }}
                    >
                        {(field) => (
                            <Input
                                label="Stock"
                                type="number"
                                min={0}
                                value={field.state.value}
                                onBlur={field.handleBlur}
                                onChange={(e) => field.handleChange(Number(e.target.value))}
                                error={field.state.meta.errors.join(', ')}
                            />
                        )}
                    </formStock.Field>

                    <formStock.Field name="disponible">
                        {(field) => (
                            <label className="flex items-center gap-2 text-sm">
                                <input
                                    type="checkbox"
                                    checked={field.state.value}
                                    onChange={(e) => field.handleChange(e.target.checked)}
                                />
                                Disponible
                            </label>
                        )}
                    </formStock.Field>

                    {guardarStock.error && <EstadoError mensaje={handleApiError(guardarStock.error)} />}

                    <div className="flex justify-end gap-2">
                        <Button variante="secundario" onClick={() => setProductoStock(null)}>
                            Cancelar
                        </Button>
                        <Button type="submit" disabled={guardarStock.isPending}>
                            Guardar
                        </Button>
                    </div>
                </form>
            </Modal>
        </section>
    )
}

export default AdminProductosPage