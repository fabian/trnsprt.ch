import { Link } from 'react-router-dom';
import type { StopPoint } from '../api/types';
import { formatDateTime } from '../lib/format';

export function stopId(point: StopPoint): string | undefined {
    return (point.station ?? point.location)?.id;
}

export function Delay({ delay }: { delay: number | null }) {
    if (!delay) return null;
    return <span className="delay">+{delay}</span>;
}

export function Platform({ point }: { point: StopPoint }) {
    const prognosis = point.prognosis?.platform;
    if (prognosis && prognosis !== point.platform) {
        return <span className="text-danger">{prognosis}</span>;
    }
    return <>{point.platform}</>;
}

export function LocationLink({ point, datetime }: { point: StopPoint; datetime: string | null }) {
    const location = point.location ?? point.station;
    if (!location) return null;
    if (location.id) {
        const dt = formatDateTime(datetime);
        return (
            <Link to={`/s?station=${encodeURIComponent(location.name)}${dt ? `&datetime=${encodeURIComponent(dt)}` : ''}`}>
                {location.name}
            </Link>
        );
    }
    return <>{location.name}</>;
}
