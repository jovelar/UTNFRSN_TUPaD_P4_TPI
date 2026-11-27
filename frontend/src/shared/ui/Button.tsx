import type { ComponentProps } from 'react'

type Variante = 'primario' | 'secundario' | 'peligro'

const estilos: Record<Variante, string> = {
    primario: 'bg-blue-600 text-white hover:bg-blue-700',
    secundario: 'bg-gray-200 text-gray-800 hover:bg-gray-300',
    peligro: 'bg-red-600 text-white hover:bg-red-700',
}

type ButtonProps = ComponentProps<'button'> & {
    variante?: Variante
}

function Button({ variante = 'primario', className = '', type = 'button', ...props }: ButtonProps) {
    return (
        <button
            type={type}
            className={`rounded px-3 py-1.5 text-sm font-medium disabled:opacity-50 ${estilos[variante]} ${className}`}
            {...props}
        />
    )
}

export default Button