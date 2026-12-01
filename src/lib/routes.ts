import type { TripRef } from '../api/types';

export function tripPath(trip: TripRef): string {
    return '/t/' + encodeURIComponent(trip.id) + '?date=' + encodeURIComponent(trip.date);
}
