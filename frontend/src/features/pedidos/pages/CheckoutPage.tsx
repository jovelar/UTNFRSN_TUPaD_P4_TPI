import { useForm } from '@tanstack/react-form'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Navigate, useNavigate } from 'react-router-dom'
import { handleApiError } from '../../../shared/api/handleApiError'
import EstadoError from '../../../shared/components/EstadoError'
import Button from '../../../shared/ui/Button'
import Card from '../../../shared/ui/Card'
import Input from '../../../shared/ui/Input'
import { useCartStore } from '../../../store/cartStore'
import { crearPedido } from '../api/pedidos'
import type { FormaPago } from '../types/pedido'

function CheckoutPage() {
    const items = useCartStore((s) => s.items)
    const total = useCartStore((s) => s.total)
    const vaciar = useCartStore((s) => s.vaciar)
    const queryClient = useQueryClient()
    const navigate = useNavigate()

    const mutation = useMutation({
        mutationFn: crearPedido,
        onSuccess: () => {
            vaciar()
            void queryClient.invalidateQueries({ queryKey: ['pedidos'] })
            void queryClient.invalidateQueries({ queryKey: ['productos'] })
            navigate('/mis-pedidos')
        },
    })

    const form = useForm({
        defaultValues: { direccion_entrega: '', forma_pago: 'EFECTIVO' as FormaPago, notas: '' },
        onSubmit: async ({ value }) => {
            try {
                await mutation.mutateAsync({
                    items: items.map((i) => ({ producto_id: i.producto_id, cantidad: i.cantidad })),
                    forma_pago: value.forma_pago,
                    direccion_entrega: value.direccion_entrega,
                    notas: value.notas.trim() || null,
                })
            } catch {
                // El error queda en la mutación y se muestra en pantalla
            }
        },
    })

    if (items.length === 0) return <Navigate to="/carrito" replace />

    return (
        <section className="mx-auto flex max-w-lg flex-col gap-4">
            <h2 className="text-2xl font-bold">Confirmar pedido</h2>

            <Card>
                <ul className="text-sm">
                    {items.map((i) => (
                        <li key={i.producto_id} className="flex justify-between py-1">
                            <span>
                                {i.cantidad} × {i.nombre}
                            </span>
                            <span>$ {(i.precio_unitario * i.cantidad).toFixed(2)}</span>
                        </li>
                    ))}
                </ul>
                <p className="mt-2 text-right font-bold">Total: $ {total().toFixed(2)}</p>
            </Card>

            <Card>
                <form
                    onSubmit={(e) => {
                        e.preventDefault()
                        void form.handleSubmit()
                    }}
                    className="flex flex-col gap-4"
                >
                    <form.Field
                        name="direccion_entrega"
                        validators={{
                            onChange: ({ value }) =>
                                value.trim().length < 5 || value.length > 200 ? 'Entre 5 y 200 caracteres' : undefined,
                        }}
                    >
                        {(field) => (
                            <Input
                                label="Dirección de entrega"
                                value={field.state.value}
                                onBlur={field.handleBlur}
                                onChange={(e) => field.handleChange(e.target.value)}
                                error={field.state.meta.errors.join(', ')}
                            />
                        )}
                    </form.Field>

                    <form.Field name="forma_pago">
                        {(field) => (
                            <label className="block text-sm">
                                Forma de pago
                                <select
                                    value={field.state.value}
                                    onChange={(e) => field.handleChange(e.target.value as FormaPago)}
                                    className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
                                >
                                    <option value="EFECTIVO">Efectivo</option>
                                    <option value="TRANSFERENCIA">Transferencia</option>
                                </select>
                            </label>
                        )}
                    </form.Field>

                    <form.Field name="notas">
                        {(field) => (
                            <Input
                                label="Notas (opcional)"
                                value={field.state.value}
                                onBlur={field.handleBlur}
                                onChange={(e) => field.handleChange(e.target.value)}
                            />
                        )}
                    </form.Field>

                    {mutation.error && <EstadoError mensaje={handleApiError(mutation.error)} />}

                    <form.Subscribe selector={(s) => [s.canSubmit, s.isSubmitting] as const}>
                        {([puedeEnviar, enviando]) => (
                            <Button type="submit" disabled={!puedeEnviar || enviando}>
                                {enviando ? 'Enviando…' : 'Confirmar pedido'}
                            </Button>
                        )}
                    </form.Subscribe>
                </form>
            </Card>
        </section>
    )
}

export default CheckoutPage