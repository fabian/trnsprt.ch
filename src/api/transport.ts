import type {
    ConnectionsQuery,
    ConnectionsResponse,
    FormationResponse,
    LocationsResponse,
    StationboardResponse,
    TripResponse,
} from './types';

const API_BASE = (import.meta.env.VITE_API_BASE as string | undefined) ?? 'https://transport.opendata.ch/v1';

export class ApiError extends Error {
    constructor(
        public readonly status: number,
        public readonly statusText: string,
        public readonly detail?: string,
    ) {
        super(`${status} ${statusText}`);
        this.name = 'ApiError';
    }
}

async function request<T>(
    endpoint: string,
    params: Record<string, string | number | null | undefined>,
    signal?: AbortSignal,
): Promise<T> {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
        if (value !== undefined && value !== null && value !== '') {
            query.set(key, String(value));
        }
    }
    const url = `${API_BASE}/${endpoint}${query.size > 0 ? `?${query.toString()}` : ''}`;
    const response = await fetch(url, { signal });
    if (!response.ok) {
        let detail: string | undefined;
        try {
            detail = (await response.json())?.errors?.[0]?.message;
        } catch {
            /* body was not JSON */
        }
        throw new ApiError(response.status, response.statusText, detail);
    }
    return (await response.json()) as T;
}

export function locations(
    params: { query?: string; x?: number; y?: number; type?: string },
    signal?: AbortSignal,
): Promise<LocationsResponse> {
    return request<LocationsResponse>('locations', params, signal);
}

export function connections(params: ConnectionsQuery, signal?: AbortSignal): Promise<ConnectionsResponse> {
    return request<ConnectionsResponse>('connections', params, signal);
}

export function stationboard(
    params: { station: string; datetime?: string },
    signal?: AbortSignal,
): Promise<StationboardResponse> {
    return request<StationboardResponse>('stationboard', params, signal);
}

export function trip(
    params: { id?: string; number?: string; date?: string },
    signal?: AbortSignal,
): Promise<TripResponse> {
    return request<TripResponse>('trip', params, signal);
}

export function formation(
    params: { id: string; date?: string },
    signal?: AbortSignal,
): Promise<FormationResponse> {
    return request<FormationResponse>('formation', params, signal);
}
