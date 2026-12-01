export default function Occupancy({ level }: { level?: number | null }) {
    if (!level || level <= 0) {
        return null;
    }
    return (
        <small title="Expected occupancy 2nd class">
            {[0, 1, 2].map((i) => (
                <span key={i} className={`glyphicon glyphicon-user ${i < level ? 'text-muted' : 'text-disabled'}`} />
            ))}
        </small>
    );
}
