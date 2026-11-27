type SkeletonProps = {
    cantidad?: number
}

function Skeleton({ cantidad = 6 }: SkeletonProps) {
    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: cantidad }, (_, i) => (
                <div key={i} className="h-40 animate-pulse rounded-lg bg-gray-200" />
            ))}
        </div>
    )
}

export default Skeleton