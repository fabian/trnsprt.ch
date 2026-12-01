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

export interface Journey {
    name?: string;
    number?: string;
    category: string;
    operator?: string;
    capacity1st?: number | null;
    capacity2nd?: number | null;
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
    number: string;
    operator?: string;
    bg?: string;
    fg?: string;
}

export interface StationboardResponse {
    station: Station | null;
    stationboard: StationboardEntry[];
}

export interface ConnectionsQuery {
    from: string;
    to: string;
    datetime?: string;
    page?: number;
    isArrivalTime?: string;
    [key: string]: string | number | undefined;
}
