import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { TripRef } from '../api/types';
import { tripPath } from '../lib/routes';

export default function JourneyBadge({
    bg,
    fg,
    trip,
    from,
    to,
    children,
}: {
    bg?: string;
    fg?: string;
    trip?: TripRef;
    from?: string;
    to?: string;
    children: ReactNode;
}) {
    const style = { backgroundColor: bg || '#ddd', color: fg || '#555' };
    if (trip) {
        return (
            <Link to={tripPath(trip, from, to)} className="journey-line" style={style}>
                {children}
            </Link>
        );
    }
    return (
        <span className="journey-line" style={style}>
            {children}
        </span>
    );
}
