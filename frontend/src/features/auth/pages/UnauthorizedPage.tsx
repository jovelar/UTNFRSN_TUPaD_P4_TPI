import { Link } from 'react-router-dom'
import Card from '../../../shared/ui/Card'

function UnauthorizedPage() {
    return (
        <Card className="mx-auto mt-10 max-w-md text-center">
            <h2 className="mb-2 text-xl font-bold">Sin permiso</h2>
            <p className="mb-4 text-gray-600">No tenés permisos para ver esta pantalla.</p>
            <Link to="/" className="text-blue-600 hover:underline">
                Volver al inicio
            </Link>
        </Card>
    )
}

export default UnauthorizedPage