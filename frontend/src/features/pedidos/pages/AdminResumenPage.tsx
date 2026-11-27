import { useQuery } from '@tanstack/react-query'
import { handleApiError } from '../../../shared/api/handleApiError'
import EstadoError from '../../../shared/components/EstadoError'
import { obtenerResumen } from '../api/pedidos'
import TarjetaResumen from '../components/TarjetaResumen'

function AdminResumenPage() {
    const { data, isLoading, error } = useQuery({
        queryKey: ['pedidos', 'resumen'],
        queryFn: obtenerResumen,
    })

    return (
        <section className="flex flex-col gap-4">
            <h2 className="text-2xl font-bold">Resumen</h2>

            {isLoading ? (
                <p className="text-gray-600">Cargando resumen…</p>
            ) : error ? (
                <EstadoError mensaje={handleApiError(error)} />
            ) : (
                data && (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        <TarjetaResumen titulo="Pendientes" valor={data.pendientes} />
                        <TarjetaResumen titulo="En preparación" valor={data.en_preparacion} />
                        <TarjetaResumen titulo="Entregados" valor={data.entregados} />
                        <TarjetaResumen titulo="Cancelados" valor={data.cancelados} />
                        <TarjetaResumen titulo="Pedidos de hoy" valor={data.pedidos_hoy} />
                        <TarjetaResumen
                            titulo="Ingresos (entregados)"
                            valor={`$ ${data.ingresos_entregados.toFixed(2)}`}
                        />
                    </div>
                )
            )}
        </section>
    )
}

export default AdminResumenPage