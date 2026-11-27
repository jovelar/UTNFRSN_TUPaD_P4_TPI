import type { ReactNode } from 'react'

type ModalProps = {
  abierto: boolean
  titulo: string
  onCerrar: () => void
  children: ReactNode
}

function Modal({ abierto, titulo, onCerrar, children }: ModalProps) {
  if (!abierto) return null

  return (
    <div className="fixed inset-0 z-10 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-lg">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-xl font-bold">{titulo}</h3>
          <button type="button" onClick={onCerrar} className="text-gray-500 hover:text-gray-800">
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

export default Modal