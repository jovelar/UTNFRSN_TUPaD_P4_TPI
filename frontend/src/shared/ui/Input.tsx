import type { ComponentProps } from 'react'

type InputProps = ComponentProps<'input'> & {
    label: string
    error?: string
}

function Input({ label, error, className = '', ...props }: InputProps) {
    return (
        <label className="block text-sm">
            {label}
            <input
                className={`mt-1 w-full rounded border border-gray-300 px-3 py-2 outline-none focus:border-blue-500 ${className}`}
                {...props}
            />
            {error && <span className="mt-1 block text-xs text-red-600">{error}</span>}
        </label>
    )
}

export default Input