import { Fragment, useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom';
import { formation as fetchFormation, trip as fetchTrip } from '../api/transport';
import type { FormationResponse, FormationStop, TripResponse } from '../api/types';
import { withJourneyColor } from '../agencyColors';
import ApiErrorMessage from '../components/ApiErrorMessage';
import { CoachStrip, FormationLegend, FormationStatus } from '../components/Formation';
import JourneyBadge from '../components/JourneyBadge';
import Occupancy from '../components/Occupancy';
import { Delay, LocationLink, Platform } from '../components/Stop';
import { formatDate, formatDateTimeDisplay, formatTime, nowDateTime, parseApiDate } from '../lib/format';
import { tripPath } from '../lib/routes';

export default function TripPage() {
    const location = useLocation();
    return <Trip key={location.pathname + location.search} />;
}

function Trip() {
    const params = useParams();
    const [searchParams, setSearchParams] = useSearchParams();
    const id = params.id ?? '';
    const number = searchParams.get('number') ?? '';
    const date = searchParams.get('date') ?? '';

    const [expanded, setExpanded] = useState<number | null>(null);
    const toggle = (index: number) => setExpanded(expanded === index ? null : index);

    const [data, setData] = useState<TripResponse | null>(null);
    const [error, setError] = useState<Error | null>(null);
    const [loading, setLoading] = useState(false);

    const [formation, setFormation] = useState<FormationResponse | null>(null);
    const [formationError, setFormationError] = useState<Error | null>(null);
    const [formationLoading, setFormationLoading] = useState(false);
    const [formationTick, setFormationTick] = useState(0);

    const [numberInput, setNumberInput] = useState(number);
    const [dateInput, setDateInput] = useState(date || nowDateTime().slice(0, 10));

    useEffect(() => {
        if (!id && !number) return;
        const controller = new AbortController();
        setLoading(true);
        fetchTrip({ id: id || undefined, number: number || undefined, date: date || undefined }, controller.signal)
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
    }, [id, number, date]);

    const trips = useMemo(
        () =>
            (data?.trips ?? [])
                .map((t) => withJourneyColor(t))
                .sort(
                    (a, b) =>
                        (a.passList?.[0]?.departureTimestamp ?? 0) - (b.passList?.[0]?.departureTimestamp ?? 0),
                ),
        [data],
    );
    const trip = id && trips.length > 0 ? trips[0] : null;
    const tripRef = trip?.trip;
    const firstDeparture = trip?.passList?.[0]?.departure;
    useEffect(() => {
        if (!tripRef) return;
        const controller = new AbortController();
        setFormation(null);
        setFormationLoading(true);
        setFormationError(null);
        fetchFormation({ id: tripRef.id, date: tripRef.date }, controller.signal)
            .then((res) => {
                setFormation(res);
                setFormationLoading(false);
            })
            .catch((e: Error) => {
                if (e.name !== 'AbortError') {
                    setFormationError(e);
                    setFormationLoading(false);
                }
            });
        return () => controller.abort();
    }, [tripRef?.id, tripRef?.date, formationTick]);

    useEffect(() => {
        if (formation?.status !== 'pending' || !firstDeparture || formationTick >= 2) return;
        if (parseApiDate(firstDeparture).getTime() - Date.now() > 10 * 60 * 60 * 1000) return;
        const timer = setTimeout(() => setFormationTick((t) => t + 1), 5000);
        return () => clearTimeout(timer);
    }, [formation, formationTick, firstDeparture]);

    const formationByStation = useMemo(() => {
        const map = new Map<string, FormationStop>();
        if (formation?.status === 'available') {
            for (const stop of formation.stops) {
                if (stop.station?.id) map.set(stop.station.id, stop);
            }
        }
        return map;
    }, [formation]);

    const stationNames = useMemo(() => {
        const map = new Map<string, string>();
        for (const stop of trip?.passList ?? []) {
            const s = stop.station ?? stop.location;
            if (s?.id && s.name) map.set(s.id, s.name);
        }
        return map;
    }, [trip]);

    useEffect(() => {
        document.title = trip ? `${trip.category} ${trip.number} to ${trip.to ?? ''}`.trim() : 'Swiss Public Transport';
    }, [trip]);

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        const next = new URLSearchParams();
        if (numberInput) next.set('number', numberInput);
        if (dateInput) next.set('date', dateInput);
        setSearchParams(next);
    };

    const stops = trip?.passList ?? [];
    const formationAvailable = formation?.status === 'available';

    const firstFormation =
        formationAvailable && stops.length > 0
            ? formationByStation.get(stops[0].station?.id ?? stops[0].location?.id ?? '') ?? formation?.stops[0]
            : undefined;

    return (
        <div className="row">
            {!id && (
                <div className="col-sm-12 col-md-10">
                    <form onSubmit={submit}>
                        <div className="row">
                            <div className="col-xs-5">
                                <div className="form-group">
                                    <input
                                        type="text"
                                        className="form-control"
                                        name="number"
                                        value={numberInput}
                                        placeholder="Train number (e.g. 8)"
                                        autoFocus={!number}
                                        onChange={(e) => setNumberInput(e.target.value)}
                                    />
                                </div>
                            </div>
                            <div className="col-xs-4">
                                <div className="form-group">
                                    <input
                                        type="date"
                                        className="form-control"
                                        name="date"
                                        value={dateInput}
                                        onChange={(e) => setDateInput(e.target.value)}
                                    />
                                </div>
                            </div>
                            <div className="col-xs-3">
                                <input type="submit" className="btn btn-primary" value="Search" />
                            </div>
                        </div>
                    </form>
                    {loading && <p>Loading…</p>}
                    {error && <ApiErrorMessage error={error} />}
                    {!loading && !error && data && data.trips.length === 0 && (
                        <p>No trip with number {number} runs on {formatDate(date) || 'today'}.</p>
                    )}
                    {!loading && !error && trips.length > 0 && (
                        <>
                            <p>
                                Trips with number {number} on {formatDate(date) || 'today'}:
                            </p>
                            <table className="table connections">
                                <colgroup>
                                    <col width="20%" />
                                    <col width="57%" />
                                    <col width="23%" />
                                </colgroup>
                                <thead>
                                    <tr>
                                        <th>Departs</th>
                                        <th>Journey</th>
                                        <th></th>
                                    </tr>
                                </thead>
                                {trips.map((t, i) => (
                                    <tbody key={i}>
                                        <tr>
                                            <td>{formatTime(t.passList?.[0]?.departure ?? null)}</td>
                                            <td>
                                                <JourneyBadge bg={t.bg} fg={t.fg}>
                                                    {t.category} {t.number}
                                                </JourneyBadge>{' '}
                                                {t.passList?.[0]?.station?.name} – {t.to}
                                            </td>
                                            <td>{t.trip && <Link to={tripPath(t.trip)}>Details</Link>}</td>
                                        </tr>
                                    </tbody>
                                ))}
                            </table>
                        </>
                    )}
                </div>
            )}
            {id && (
                <div className="col-sm-12">
                    {loading && <p>Loading…</p>}
                    {error && <ApiErrorMessage error={error} />}
                    {!loading && !error && data && data.trips.length === 0 && (
                        <p>No trip with this id runs on {formatDate(date) || 'today'}.</p>
                    )}
                    {trip && (
                        <>
                            <h2>
                                <JourneyBadge bg={trip.bg} fg={trip.fg}>
                                    {trip.category} {trip.number}
                                </JourneyBadge>{' '}
                                to {trip.to}
                            </h2>
                            <p className="text-muted">
                                {trip.operator ? `${trip.operator} · ` : ''}
                                {formatDate(trip.trip?.date ?? date)}
                                {trip.cancelled && <span className="text-danger"> · cancelled</span>}
                            </p>
                            {trip.cancelled && <p className="text-danger">This trip does not run.</p>}
                            {firstFormation && (
                                <div className="formation-top">
                                    <CoachStrip
                                        stop={firstFormation}
                                        stationNames={stationNames}
                                        fallbackDestination={trip.to}
                                        showSectors={false}
                                    />
                                </div>
                            )}
                            {stops.length > 0 && (
                                <table className="table connections trip">
                                    <colgroup>
                                        <col width="20%" />
                                        <col width="57%" />
                                        <col width="23%" />
                                    </colgroup>
                                    <thead>
                                        <tr>
                                            <th>Time</th>
                                            <th>Station</th>
                                            <th>
                                                <span className="visible-xs-inline">Pl.</span>
                                                <span className="hidden-xs">Platform</span>
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {stops.map((stop, i) => {
                                            const fstop = formationAvailable
                                                ? formationByStation.get(stop.station?.id ?? stop.location?.id ?? '')
                                                : undefined;
                                            const showFormation = !!fstop && expanded === i;
                                            return (
                                                <Fragment key={i}>
                                                    <tr
                                                        className={fstop ? 'expandable' : undefined}
                                                        onClick={fstop ? () => toggle(i) : undefined}
                                                    >
                                                        <td>
                                                            {stop.arrival && (
                                                                <>
                                                                    {formatTime(stop.arrival)}
                                                                    <br />
                                                                </>
                                                            )}
                                                            {formatTime(stop.departure)}
                                                            <Delay delay={stop.delay} />
                                                        </td>
                                                        <td>
                                                            <LocationLink
                                                                point={stop}
                                                                datetime={stop.departure ?? stop.arrival}
                                                            />
                                                        </td>
                                                        <td>
                                                            <Platform point={stop} />
                                                            <br />
                                                            <Occupancy level={stop.prognosis?.capacity2nd} />
                                                        </td>
                                                    </tr>
                                                    {showFormation && fstop && (
                                                        <tr className="section">
                                                            <td colSpan={3}>
                                                                <CoachStrip
                                                                    stop={fstop}
                                                                    stationNames={stationNames}
                                                                    fallbackDestination={trip.to}
                                                                />
                                                            </td>
                                                        </tr>
                                                    )}
                                                </Fragment>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            )}
                            {stops.length === 0 &&
                                formationAvailable &&
                                formation?.stops.map((fstop, i) => (
                                    <div key={i} className="formation-stop">
                                        <strong>{fstop.station?.name}</strong>{' '}
                                        <span className="text-muted">{formatTime(fstop.departure)}</span>
                                        <CoachStrip
                                            stop={fstop}
                                            stationNames={stationNames}
                                            fallbackDestination={trip.to}
                                        />
                                    </div>
                                ))}
                            {formationLoading && <p>Loading formation…</p>}
                            {formationError && <p className="text-muted">The formation could not be loaded.</p>}
                            {formation && formationAvailable && (
                                <>
                                    <FormationLegend />
                                    <p className="text-muted">
                                        Formation (front of the train first) from the Train Formation Service of{' '}
                                        <a href="https://opentransportdata.swiss/">opentransportdata.swiss</a>
                                        {formation.updated
                                            ? `, updated ${formatDateTimeDisplay(formation.updated)}`
                                            : ''}
                                        . Pictograms:{' '}
                                        <a href="https://digital.sbb.ch/en/foundation/assets/fpl/">SBB FPL</a>{' '}
                                        (Apache-2.0).
                                    </p>
                                </>
                            )}
                            {formation && !formationAvailable && (
                                <FormationStatus
                                    formation={formation}
                                    onCheckAgain={() => setFormationTick((t) => t + 1)}
                                />
                            )}
                        </>
                    )}
                </div>
            )}
        </div>
    );
}
