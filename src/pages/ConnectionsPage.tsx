import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { connections as fetchConnections, locations } from '../api/transport';
import type { Connection, ConnectionsResponse, Station } from '../api/types';
import { withJourneyColor } from '../agencyColors';
import ApiErrorMessage from '../components/ApiErrorMessage';
import ConnectionsTable from '../components/ConnectionsTable';
import StationInput from '../components/StationInput';
import { nowDateTime, toApiDateTime, toInputValue } from '../lib/format';

// The API's first station is the resolved match (score >= 101); closely
// matching alternatives follow.
function stationSuggestions(stations: Station[] | undefined): string[] {
    if (!stations?.[0] || (stations[0].score ?? -1) >= 101) return [];
    return stations.slice(1, 4).filter((s) => (s.score ?? 0) > 97).map((s) => s.name);
}

function connectionsPath(to: string, from: string, at: string, extra?: Record<string, string>): string {
    const query = new URLSearchParams(extra);
    return (
        '/to/' +
        encodeURIComponent(to) +
        (from ? '/from/' + encodeURIComponent(from) : '') +
        (at ? '/at/' + encodeURIComponent(at) : '') +
        (query.size > 0 ? `?${query.toString()}` : '')
    );
}

function fnv1a(text: string): number {
    let hash = 0x811c9dc5;
    for (let i = 0; i < text.length; i++) {
        hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193);
    }
    return hash >>> 0;
}

function connectionKey(connection: Connection): string {
    const trips = connection.sections.flatMap((section) => (section.journey?.trip ? [section.journey.trip.id] : []));
    return trips.length > 0 ? fnv1a(trips.join(' ')).toString(36) : 'walk';
}

function expandedConnection(connections: Connection[], key: string | null): number | null {
    const index = connections.findIndex((connection) => connectionKey(connection) === key);
    return index >= 0 ? index + 1 : null;
}

export default function ConnectionsPage() {
    const params = useParams();
    const [searchParams, setSearchParams] = useSearchParams();
    const navigate = useNavigate();

    const from = params.from ?? searchParams.get('from') ?? '';
    const to = params.to ?? searchParams.get('to') ?? '';
    const at = params.at ?? searchParams.get('datetime') ?? '';
    const pageParam = Number(searchParams.get('page') ?? '0');
    const page = Number.isNaN(pageParam) ? 0 : pageParam;
    const isArrivalTime = searchParams.get('isArrivalTime');

    const [fromInput, setFromInput] = useState(from);
    const [toInput, setToInput] = useState(to);
    const [datetimeInput, setDatetimeInput] = useState(at ? toInputValue(at) : '');
    const [fromPlaceholder, setFromPlaceholder] = useState('');

    const [data, setData] = useState<ConnectionsResponse | null>(null);
    const [error, setError] = useState<Error | null>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => setFromInput(from), [from]);
    useEffect(() => setToInput(to), [to]);

    // Geolocation: suggest the nearest station as the "from" placeholder.
    useEffect(() => {
        if (from || !navigator.geolocation) return;
        let cancelled = false;
        navigator.geolocation.getCurrentPosition(
            (position) => {
                locations({ x: position.coords.latitude, y: position.coords.longitude })
                    .then((res) => {
                        if (!cancelled && res.stations.length > 0) {
                            setFromPlaceholder(res.stations[0].name);
                        }
                    })
                    .catch(() => {
                        /* keep the plain placeholder */
                    });
            },
            () => {
                /* user denied */
            },
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
        );
        return () => {
            cancelled = true;
        };
    }, [from]);

    useEffect(() => {
        if (!from || !to) {
            setData(null);
            setError(null);
            return;
        }
        const controller = new AbortController();
        setLoading(true);
        setError(null);
        fetchConnections(
            { from, to, datetime: at || undefined, page, isArrivalTime: isArrivalTime ?? undefined },
            controller.signal,
        )
            .then((res) => {
                setData(res);
                setLoading(false);
            })
            .catch((e: Error) => {
                if (e.name !== 'AbortError') {
                    setError(e);
                    setLoading(false);
                }
            });
        return () => controller.abort();
    }, [from, to, at, page, isArrivalTime]);

    const connections: Connection[] = useMemo(
        () =>
            (data?.connections ?? []).map((connection) => ({
                ...connection,
                sections: connection.sections.map((section) => ({
                    ...section,
                    journey: section.journey ? withJourneyColor(section.journey) : null,
                })),
            })),
        [data],
    );
    const expanded = expandedConnection(connections, searchParams.get('k'));

    const fromName = data?.from?.name ?? from;
    const toName = data?.to?.name ?? to;
    const linkDatetime = at || (connections.length > 0 ? nowDateTime() : '');

    // prefill the datetime input with the effective time when results are shown
    useEffect(() => {
        setDatetimeInput(at ? toInputValue(at) : connections.length > 0 ? toInputValue(nowDateTime()) : '');
    }, [at, connections.length]);
    const stationsFrom = stationSuggestions(data?.stations?.from);
    const stationsTo = stationSuggestions(data?.stations?.to);

    useEffect(() => {
        document.title = connections.length > 0 ? `${fromName} – ${toName}` : 'Swiss Public Transport';
    }, [connections.length, fromName, toName]);

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        navigate(connectionsPath(toInput, fromInput || fromPlaceholder, toApiDateTime(datetimeInput)));
    };

    const toggle = (index: number) => {
        setSearchParams(
            (prev) => {
                const next = new URLSearchParams(prev);
                if (expanded === index) {
                    next.delete('k');
                } else {
                    next.set('k', connectionKey(connections[index - 1]));
                }
                return next;
            },
            { replace: true },
        );
    };

    const pageExtra = (p: number): Record<string, string> => ({
        page: String(p),
        ...(isArrivalTime ? { isArrivalTime } : {}),
    });

    const sbbUrl = linkDatetime
        ? `sbbmobile://timetable?from=${encodeURIComponent(fromName)}&to=${encodeURIComponent(toName)}&time=${Math.floor(
              new Date(linkDatetime.replace(' ', 'T')).getTime() / 1000,
          )}&timemode=${isArrivalTime ? 'arrival' : 'departure'}`
        : null;

    const suggestionLinks = (stations: string[], swap: boolean) =>
        stations.length > 0 ? (
            <p>
                Did you mean:{' '}
                {stations.map((s, i) => (
                    <span key={s}>
                        <Link to={connectionsPath(swap ? fromName : toName, swap ? s : toName, linkDatetime)}>
                            {s}
                        </Link>
                        {i < stations.length - 1 ? ', ' : ''}
                    </span>
                ))}
            </p>
        ) : null;

    return (
        <div className="row">
            <div className="col-sm-5 form-query">
                <form onSubmit={submit}>
                    <div className="row">
                        <div className="col-xs-6 station">
                            <div className="form-group">
                                <StationInput
                                    name="from"
                                    value={fromInput}
                                    placeholder={fromPlaceholder || 'From'}
                                    tabIndex={1}
                                    onChange={setFromInput}
                                />
                                {suggestionLinks(stationsFrom, false)}
                            </div>
                        </div>
                        <div className="col-xs-6 station">
                            <div className="form-group">
                                <StationInput
                                    name="to"
                                    value={toInput}
                                    placeholder="To"
                                    tabIndex={2}
                                    autoFocus={!to}
                                    onChange={setToInput}
                                />
                                {suggestionLinks(stationsTo, true)}
                            </div>
                        </div>
                    </div>
                    <div className="row">
                        <div className="col-xs-6 date">
                            <input
                                type="datetime-local"
                                className="form-control"
                                name="datetime"
                                value={datetimeInput}
                                placeholder="Date and time (optional)"
                                tabIndex={3}
                                onChange={(e) => setDatetimeInput(e.target.value)}
                            />
                        </div>
                        <div className="col-xs-6 apply">
                            <input type="submit" className="btn btn-primary" value="Search" tabIndex={5} />
                            <Link className="btn btn-link" to="/" tabIndex={6}>
                                Clear
                            </Link>
                        </div>
                    </div>
                </form>
            </div>
            <div className="col-sm-7">
                {loading && <p>Loading…</p>}
                {error && <ApiErrorMessage error={error} />}
                {!loading && !error && connections.length > 0 && (
                    <>
                        <ConnectionsTable connections={connections} expanded={expanded} onToggle={toggle} />
                        <div className="row">
                            <div className="col-xs-3">
                                <Link to={connectionsPath(toName, fromName, linkDatetime, pageExtra(page - 1))} tabIndex={8}>
                                    Earlier
                                </Link>
                            </div>
                            <div className="col-xs-6 text-center">
                                <Link to={connectionsPath(fromName, toName, linkDatetime)} tabIndex={7}>
                                    Opposite direction
                                </Link>
                                <br />
                                {sbbUrl && (
                                    <a href={sbbUrl} tabIndex={10}>
                                        Open in SBB app
                                    </a>
                                )}
                            </div>
                            <div className="col-xs-3 text-right">
                                <Link to={connectionsPath(toName, fromName, linkDatetime, pageExtra(page + 1))} tabIndex={9}>
                                    Later
                                </Link>
                            </div>
                        </div>
                    </>
                )}
                {!loading && !error && connections.length === 0 && (
                    <>
                        <p>Fill out the form to search for a connection with public transport.</p>
                        <p>Share the found connection by copying the web address into any message.</p>
                    </>
                )}
            </div>
        </div>
    );
}
