export interface Coordinate {
    type: string;
    x: number; // longitude
    y: number; // latitude
}

export interface Station {
    id: string;
    name: string;
    score: number | null;
    coordinate?: Coordinate;
    distance?: number | null;
}

export interface LocationsResponse {
    stations: Station[];
}

export interface Prognosis {
    platform: string | null;
    arrival: string | null;
    departure: string | null;
    capacity1st: number | null;
    capacity2nd: number | null;
}

export interface StopPoint {
    station?: Station;
    location?: { id?: string; name: string; coordinate?: Coordinate };
    arrival: string | null;
    arrivalTimestamp: number | null;
    departure: string | null;
    departureTimestamp: number | null;
    delay: number | null;
    platform: string;
    prognosis: Prognosis;
}

export interface TripRef {
    id: string;
    date: string;
}

export interface Journey {
    name?: string;
    number?: string;
    category: string;
    subcategory?: string | null;
    categoryCode?: number | null;
    operator?: string;
    to?: string;
    passList?: StopPoint[];
    capacity1st?: number | null;
    capacity2nd?: number | null;
    trip?: TripRef;
    cancelled?: boolean;
    bg?: string;
    fg?: string;
}

export interface Section {
    departure: StopPoint;
    arrival: StopPoint;
    journey: Journey | null;
}

export interface Connection {
    from: StopPoint;
    to: StopPoint;
    duration: string; // e.g. "00d03:45:00"
    sections: Section[];
    capacity1st: number | null;
    capacity2nd: number | null;
}

export interface ConnectionsResponse {
    from: Station | null;
    to: Station | null;
    stations: { from: Station[]; to: Station[] };
    connections: Connection[];
}

export interface StationboardEntry {
    stop: StopPoint;
    to: string;
    name: string;
    category: string;
    subcategory?: string | null;
    categoryCode?: number | null;
    number: string;
    operator?: string;
    passList?: StopPoint[];
    trip?: TripRef;
    bg?: string;
    fg?: string;
}

export interface StationboardResponse {
    station: Station | null;
    stationboard: StationboardEntry[];
}

export interface TripResponse {
    trips: Journey[];
}

export type CoachType =
    | 'coach'
    | 'family'
    | 'restaurant'
    | 'couchette'
    | 'sleeper'
    | 'baggage'
    | 'locomotive'
    | 'parked'
    | 'other';

export type CoachOffer =
    | 'wheelchair'
    | 'business'
    | 'family'
    | 'stroller'
    | 'lowFloor'
    | 'bicycle'
    | 'bicycleReservation';

export interface FormationCoach {
    position: number;
    sector: string | null;
    number: string | null;
    type: CoachType;
    classes: number[];
    offers: CoachOffer[];
    closed: boolean;
    unattended: boolean;
    groupsBoarding: boolean;
    groupsInTransit: boolean;
    noPassageAhead: boolean;
    noPassageBehind: boolean;
}

export interface FormationDestination {
    id: string | null;
    name: string | null;
    fromPosition: number;
    toPosition: number;
}

export interface FormationStop {
    station: Station;
    arrival: string | null;
    departure: string | null;
    platform: string | null;
    coaches: FormationCoach[];
    destinations?: FormationDestination[];
}

export type FormationStatus = 'available' | 'pending' | 'none' | 'unsupported' | 'unknown';

export interface FormationResponse {
    status: FormationStatus;
    trip: TripRef;
    updated: string | null;
    availableFrom: string | null;
    stops: FormationStop[];
}

export interface ConnectionsQuery {
    from: string;
    to: string;
    datetime?: string;
    page?: number;
    isArrivalTime?: string;
    [key: string]: string | number | undefined;
}
