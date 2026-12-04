import { Fragment, useEffect, useMemo, useState } from 'react';
import { useLocation, useParams, useSearchParams } from 'react-router-dom';
import { formation as fetchFormation, trip as fetchTrip } from '../api/transport';
import type { FormationResponse, FormationStop, StopPoint, TripResponse } from '../api/types';
import { withJourneyColor } from '../agencyColors';
import ApiErrorMessage from '../components/ApiErrorMessage';
import { CoachStrip, FormationLegend, FormationStatus } from '../components/Formation';
import JourneyBadge from '../components/JourneyBadge';
import Occupancy from '../components/Occupancy';
import { Delay, LocationLink, Platform, stopId } from '../components/Stop';
import { formatDate, formatDateTimeDisplay, formatTime, parseApiDate } from '../lib/format';

function usedRange(stops: StopPoint[], from: string | null, to: string | null): [number, number] {
    const first = Math.max(0, stops.findIndex((stop) => stopId(stop) === from));
    const last = stops.findIndex((stop, i) => i >= first && stopId(stop) === to);
    return [first, last >= 0 ? last : stops.length - 1];
}

export default function TripPage() {
    const location = useLocation();
    return <Trip key={location.pathname + location.search} />;
}

function Trip() {
    const { id = '' } = useParams();
    const [searchParams] = useSearchParams();
    const date = searchParams.get('date') ?? '';

    const [expanded, setExpanded] = useState<number | null>(null);
    const toggle = (index: number) => setExpanded(expanded === index ? null : index);

    const [data, setData] = useState<TripResponse | null>(null);
    const [error, setError] = useState<Error | null>(null);
    const [loading, setLoading] = useState(true);

    const [formation, setFormation] = useState<FormationResponse | null>(null);
    const [formationError, setFormationError] = useState<Error | null>(null);
    const [formationLoading, setFormationLoading] = useState(false);
    const [formationTick, setFormationTick] = useState(0);

    useEffect(() => {
        const controller = new AbortController();
        fetchTrip({ id, date: date || undefined }, controller.signal)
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
    }, [id, date]);

    const trip = useMemo(() => {
        const first = data?.trips[0];
        return first ? withJourneyColor(first) : null;
    }, [data]);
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

    const stops = trip?.passList ?? [];
    const [first, last] = usedRange(stops, searchParams.get('from'), searchParams.get('to'));
    const formationAvailable = formation?.status === 'available';

    const boardingFormation =
        formationAvailable && stops.length > 0
            ? formationByStation.get(stopId(stops[first]) ?? '') ?? formation?.stops[0]
            : undefined;

    return (
        <div className="row">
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
                        {boardingFormation && (
                            <div className="formation-top">
                                <CoachStrip
                                    stop={boardingFormation}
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
                                        const outside = i < first || i > last;
                                        return (
                                            <Fragment key={i}>
                                                <tr
                                                    className={
                                                        [fstop && 'expandable', outside && 'outside']
                                                            .filter(Boolean)
                                                            .join(' ') || undefined
                                                    }
                                                    onClick={fstop ? () => toggle(i) : undefined}
                                                >
                                                    <td>
                                                        {stop.arrival && (
                                                            <span className="arrival">
                                                                {formatTime(stop.arrival)}
                                                                {!stop.departure && <Delay delay={stop.delay} />}
                                                            </span>
                                                        )}
                                                        {stop.arrival && stop.departure && <br />}
                                                        {stop.departure && (
                                                            <span className="departure">
                                                                {formatTime(stop.departure)}
                                                                <Delay delay={stop.delay} />
                                                            </span>
                                                        )}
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
        </div>
    );
}
