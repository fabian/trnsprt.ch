import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { stationboard as fetchStationboard } from '../api/transport';
import type { StationboardResponse } from '../api/types';
import { withJourneyColor } from '../agencyColors';
import ApiErrorMessage from '../components/ApiErrorMessage';
import JourneyBadge from '../components/JourneyBadge';
import Occupancy from '../components/Occupancy';
import StationInput from '../components/StationInput';
import { formatTime } from '../lib/format';

// mapbox-gl is heavy; load it only when a station map is actually shown
const StationMap = lazy(() => import('../components/StationMap'));

export default function StationboardPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const station = searchParams.get('station') ?? '';
    const datetime = searchParams.get('datetime') ?? '';

    const [stationInput, setStationInput] = useState(station);
    const [data, setData] = useState<StationboardResponse | null>(null);
    const [error, setError] = useState<Error | null>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => setStationInput(station), [station]);

    useEffect(() => {
        if (!station) {
            setData(null);
            setError(null);
            return;
        }
        const controller = new AbortController();
        setLoading(true);
        setError(null);
        fetchStationboard({ station, datetime: datetime || undefined }, controller.signal)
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
    }, [station, datetime]);

    const entries = useMemo(() => (data?.stationboard ?? []).map((j) => withJourneyColor(j)), [data]);
    const stationName = data?.station?.name ?? station;
    const coordinates = data?.station?.coordinate ?? null;

    useEffect(() => {
        document.title = station ? stationName : 'Swiss Public Transport';
    }, [station, stationName]);

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        const next = new URLSearchParams();
        if (stationInput) next.set('station', stationInput);
        if (datetime) next.set('datetime', datetime);
        setSearchParams(next);
    };

    return (
        <div className="row">
            <div className="col-sm-5">
                <form onSubmit={submit}>
                    <div className="row">
                        <div className="col-sm-6 station">
                            <div className="form-group">
                                <StationInput
                                    name="station"
                                    value={stationInput}
                                    placeholder="Station"
                                    onChange={setStationInput}
                                />
                            </div>
                        </div>
                        <div className="col-sm-6 apply">
                            <div className="form-group">
                                <input type="submit" className="btn btn-default" value="Search" />
                                <Link className="btn btn-link" to="/s">
                                    Clear
                                </Link>
                            </div>
                        </div>
                    </div>
                </form>
                {coordinates && (
                    <Suspense fallback={null}>
                        <StationMap coordinate={coordinates} />
                    </Suspense>
                )}
            </div>
            <div className="col-sm-7">
                {loading && <p>Loading…</p>}
                {error && <ApiErrorMessage error={error} />}
                {!loading && !error && entries.length > 0 && (
                    <table className="table connections">
                        <colgroup>
                            <col width="20%" />
                            <col width="57%" />
                            <col width="23%" />
                        </colgroup>
                        <thead>
                            <tr>
                                <th>Time</th>
                                <th>To</th>
                                <th>
                                    <span className="visible-xs-inline">Pl.</span>
                                    <span className="hidden-xs">Platform</span>
                                </th>
                            </tr>
                        </thead>
                        {entries.map((journey, i) => (
                            <tbody key={i}>
                                <tr>
                                    <td>
                                        {formatTime(journey.stop.departure)}
                                        {journey.stop.delay ? (
                                            <span style={{ color: '#a20d0d' }}>+{journey.stop.delay}</span>
                                        ) : null}
                                    </td>
                                    <td>
                                        {journey.to}
                                        <br />
                                        <JourneyBadge bg={journey.bg} fg={journey.fg} trip={journey.trip}>
                                            {journey.category} {journey.number}
                                        </JourneyBadge>
                                    </td>
                                    <td>
                                        {journey.stop.prognosis?.platform &&
                                        journey.stop.prognosis.platform !== journey.stop.platform ? (
                                            <span style={{ color: '#a20d0d' }}>{journey.stop.prognosis.platform}</span>
                                        ) : (
                                            journey.stop.platform
                                        )}
                                        <br />
                                        <Occupancy level={journey.stop.prognosis?.capacity2nd} />
                                    </td>
                                </tr>
                            </tbody>
                        ))}
                    </table>
                )}
            </div>
        </div>
    );
}
