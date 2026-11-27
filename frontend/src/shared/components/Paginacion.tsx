import Button from '../ui/Button'

type PaginacionProps = {
    pagina: number
    totalPaginas: number
    onCambiar: (pagina: number) => void
}

function Paginacion({ pagina, totalPaginas, onCambiar }: PaginacionProps) {
    if (totalPaginas <= 1) return null

    return (
        <div className="mt-4 flex items-center justify-center gap-3">
            <Button variante="secundario" disabled={pagina === 0} onClick={() => onCambiar(pagina - 1)}>
                Anterior
            </Button>
            <span className="text-sm">
                Página {pagina + 1} de {totalPaginas}
            </span>
            <Button
                variante="secundario"
                disabled={pagina >= totalPaginas - 1}
                onClick={() => onCambiar(pagina + 1)}
            >
                Siguiente
            </Button>
        </div>
    )
}

export default Paginacion