import type { TripRef } from '../api/types';

export function tripPath(trip: TripRef, from?: string, to?: string): string {
    const query = new URLSearchParams({ date: trip.date });
    if (from) query.set('from', from);
    if (to) query.set('to', to);
    return '/t/' + encodeURIComponent(trip.id) + '?' + query.toString();
}
