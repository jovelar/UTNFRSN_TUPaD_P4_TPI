import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { handleApiError } from '../../../shared/api/handleApiError'
import EstadoError from '../../../shared/components/EstadoError'
import EstadoVacio from '../../../shared/components/EstadoVacio'
import Paginacion from '../../../shared/components/Paginacion'
import Skeleton from '../../../shared/components/Skeleton'
import { listarCategorias } from '../../categorias/api/categorias'
import { listarProductos } from '../api/productos'
import ProductoCard from '../components/ProductoCard'

const LIMITE = 9

function CatalogoPage() {
    const [pagina, setPagina] = useState(0)
    const [search, setSearch] = useState('')
    const [categoriaId, setCategoriaId] = useState<number | undefined>(undefined)

    const categorias = useQuery({ queryKey: ['categorias'], queryFn: listarCategorias })

    const filtros = {
        skip: pagina * LIMITE,
        limit: LIMITE,
        search: search.trim() || undefined,
        categoria_id: categoriaId,
    }
    const productos = useQuery({
        queryKey: ['productos', filtros],
        queryFn: () => listarProductos(filtros),
    })

    const totalPaginas = Math.ceil((productos.data?.total ?? 0) / LIMITE)

    return (
        <section>
            <h2 className="mb-4 text-2xl font-bold">Catálogo</h2>

            <div className="mb-6 flex flex-wrap gap-3">
                <input
                    type="search"
                    placeholder="Buscar por nombre…"
                    value={search}
                    onChange={(e) => {
                        setSearch(e.target.value)
                        setPagina(0)
                    }}
                    className="flex-1 rounded border border-gray-300 px-3 py-2"
                />
                <select
                    value={categoriaId ?? ''}
                    onChange={(e) => {
                        setCategoriaId(e.target.value ? Number(e.target.value) : undefined)
                        setPagina(0)
                    }}
                    className="rounded border border-gray-300 px-3 py-2"
                >
                    <option value="">Todas las categorías</option>
                    {categorias.data?.map((c) => (
                        <option key={c.id} value={c.id}>
                            {c.nombre}
                        </option>
                    ))}
                </select>
            </div>

            {productos.isLoading ? (
                <Skeleton />
            ) : productos.isError ? (
                <EstadoError mensaje={handleApiError(productos.error)} />
            ) : productos.data?.items.length === 0 ? (
                <EstadoVacio mensaje="No hay productos que coincidan con la búsqueda." />
            ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {productos.data?.items.map((p) => (
                        <ProductoCard key={p.id} producto={p} />
                    ))}
                </div>
            )}

            <Paginacion pagina={pagina} totalPaginas={totalPaginas} onCambiar={setPagina} />
        </section>
    )
}

export default CatalogoPage