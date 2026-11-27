import { useState } from 'react'
import { useForm } from '@tanstack/react-form'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { handleApiError } from '../../../shared/api/handleApiError'
import EstadoError from '../../../shared/components/EstadoError'
import Button from '../../../shared/ui/Button'
import Card from '../../../shared/ui/Card'
import Input from '../../../shared/ui/Input'
import { useAuthStore } from '../../../store/authStore'

const requerido = ({ value }: { value: string }) => (value.trim() ? undefined : 'Campo obligatorio')

function LoginPage() {
    const usuario = useAuthStore((s) => s.usuario)
    const login = useAuthStore((s) => s.login)
    const navigate = useNavigate()
    const [error, setError] = useState<string | null>(null)

    const form = useForm({
        defaultValues: { username: '', password: '' },
        onSubmit: async ({ value }) => {
            setError(null)
            try {
                await login(value.username, value.password)
                navigate('/')
            } catch (e) {
                setError(handleApiError(e))
            }
        },
    })

    if (usuario) return <Navigate to="/" replace />

    return (
        <Card className="mx-auto mt-10 max-w-sm">
            <form
                onSubmit={(e) => {
                    e.preventDefault()
                    void form.handleSubmit()
                }}
                className="flex flex-col gap-4"
            >
                <h2 className="text-xl font-bold">Iniciar sesión</h2>

                <form.Field name="username" validators={{ onChange: requerido }}>
                    {(field) => (
                        <Input
                            label="Usuario"
                            value={field.state.value}
                            onBlur={field.handleBlur}
                            onChange={(e) => field.handleChange(e.target.value)}
                            error={field.state.meta.errors.join(', ')}
                        />
                    )}
                </form.Field>

                <form.Field name="password" validators={{ onChange: requerido }}>
                    {(field) => (
                        <Input
                            label="Contraseña"
                            type="password"
                            value={field.state.value}
                            onBlur={field.handleBlur}
                            onChange={(e) => field.handleChange(e.target.value)}
                            error={field.state.meta.errors.join(', ')}
                        />
                    )}
                </form.Field>

                {error && <EstadoError mensaje={error} />}

                <form.Subscribe selector={(s) => [s.canSubmit, s.isSubmitting] as const}>
                    {([puedeEnviar, enviando]) => (
                        <Button type="submit" disabled={!puedeEnviar || enviando}>
                            {enviando ? 'Ingresando…' : 'Ingresar'}
                        </Button>
                    )}
                </form.Subscribe>

                <p className="text-sm text-gray-600">
                    ¿No tenés cuenta?{' '}
                    <Link to="/register" className="text-blue-600 hover:underline">
                        Registrate
                    </Link>
                </p>
            </form>
        </Card>
    )
}

export default LoginPage