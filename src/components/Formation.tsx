import type { CoachOffer, CoachType, FormationCoach, FormationResponse, FormationStop } from '../api/types';
import { formatDateTimeDisplay } from '../lib/format';
import saVo from '@sbb-esta/icons/icons/sa-vo.svg?url';
import saVr from '@sbb-esta/icons/icons/sa-vr.svg?url';
import kinderwagen from '@sbb-esta/icons/icons/sa-abteilkinderwagen.svg?url';
import saFz from '@sbb-esta/icons/icons/sa-fz.svg?url';
import saBz from '@sbb-esta/icons/icons/sa-bz.svg?url';
import saRs from '@sbb-esta/icons/icons/sa-rs.svg?url';
import saNf from '@sbb-esta/icons/icons/sa-nf.svg?url';

const TYPE_LABELS: Record<CoachType, string> = {
    coach: 'Coach',
    family: 'Family coach',
    restaurant: 'Restaurant',
    couchette: 'Couchette',
    sleeper: 'Sleeper',
    baggage: 'Baggage',
    locomotive: 'Locomotive',
    parked: 'Parked',
    other: 'Other vehicle',
};

const OFFERS: Record<CoachOffer, { label: string; icon: string }> = {
    wheelchair: { label: 'Wheelchair space', icon: saRs },
    business: { label: 'Business', icon: saBz },
    family: { label: 'Family zone', icon: saFz },
    stroller: { label: 'Stroller space', icon: kinderwagen },
    lowFloor: { label: 'Low-floor access', icon: saNf },
    bicycle: { label: 'Bicycle space', icon: saVo },
    bicycleReservation: { label: 'Bicycle reservation required', icon: saVr },
};

function coachTitle(coach: FormationCoach): string {
    const parts = [TYPE_LABELS[coach.type] + (coach.number ? ' ' + coach.number : '')];
    if (coach.sector) parts.push('sector ' + coach.sector);
    if (coach.classes.length > 0) parts.push('class ' + coach.classes.join(' + '));
    parts.push(...coach.offers.map((o) => OFFERS[o].label));
    if (coach.closed) parts.push('closed');
    if (coach.unattended) parts.push('unattended');
    if (coach.groupsBoarding) parts.push('groups boarding');
    if (coach.groupsInTransit) parts.push('groups in transit');
    if (coach.noPassageAhead) parts.push('no passage ahead');
    if (coach.noPassageBehind) parts.push('no passage behind');
    return parts.join(', ');
}

interface SectorGroup {
    sector: string;
    coaches: FormationCoach[];
}

function CoachBox({ coach, isFront, isRear }: { coach: FormationCoach; isFront: boolean; isRear: boolean }) {
    return (
        <div
            className={
                'coach coach-' +
                coach.type +
                (coach.closed ? ' closed' : '') +
                (coach.noPassageBehind && !isRear ? ' no-passage' : '') +
                (isFront ? ' coach-front' : '') +
                (isRear ? ' coach-rear' : '')
            }
            title={coachTitle(coach)}
        >
            {coach.number && <span className="coach-number">{coach.number}</span>}
            <span className="coach-classes">
                {coach.classes.map((c) => (
                    <span key={c} className={'coach-class c' + c}>
                        {c}
                    </span>
                ))}
            </span>
            <span className="coach-offers">
                {coach.offers.map((o) => (
                    <img
                        key={o}
                        className="sbb-picto"
                        src={OFFERS[o].icon}
                        alt={OFFERS[o].label}
                        title={OFFERS[o].label}
                    />
                ))}
            </span>
        </div>
    );
}

function FrontArrow() {
    return (
        <span className="train-front" title="Front of the train — direction of travel">
            <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 12 H6 M12 6 L6 12 L12 18" />
            </svg>
        </span>
    );
}

export function CoachStrip({
    stop,
    stationNames,
    fallbackDestination,
    showSectors = true,
}: {
    stop: FormationStop;
    stationNames?: Map<string, string>;
    fallbackDestination?: string;
    showSectors?: boolean;
}) {
    const groups: SectorGroup[] = [];
    for (const coach of stop.coaches) {
        const sector = showSectors ? (coach.sector ?? '') : '';
        const last = groups[groups.length - 1];
        if (last && last.sector === sector) {
            last.coaches.push(coach);
        } else {
            groups.push({ sector, coaches: [coach] });
        }
    }
    const destinations = stop.destinations ?? [];
    const firstPosition = stop.coaches[0]?.position;
    const lastPosition = stop.coaches[stop.coaches.length - 1]?.position;
    const coachLabel = (position: number) =>
        stop.coaches.find((c) => c.position === position)?.number ?? String(position);
    return (
        <div className="formation">
            <div className="formation-strip">
                <FrontArrow />
                {groups.map((group, gi) => (
                    <div className="sector-group" key={gi}>
                        {showSectors && (
                            <div className="sector-label">{group.sector ? `Sector ${group.sector}` : '\u00a0'}</div>
                        )}
                        <div className="sector-coaches">
                            {group.coaches.map((coach) => (
                                <CoachBox
                                    key={coach.position}
                                    coach={coach}
                                    isFront={coach.position === firstPosition}
                                    isRear={coach.position === lastPosition}
                                />
                            ))}
                        </div>
                    </div>
                ))}
            </div>
            {destinations.length > 1 && (
                <div className="formation-destinations text-muted">
                    {destinations.map((d, i) => (
                        <span key={i}>
                            {i > 0 ? '; ' : ''}
                            {d.fromPosition === d.toPosition
                                ? `Coach ${coachLabel(d.fromPosition)}`
                                : `Coaches ${coachLabel(d.fromPosition)}–${coachLabel(d.toPosition)}`}{' '}
                            → {d.name ?? (d.id ? stationNames?.get(d.id) : null) ?? fallbackDestination ?? d.id}
                        </span>
                    ))}
                </div>
            )}
        </div>
    );
}

export function FormationLegend() {
    return (
        <p className="formation-legend text-muted">
            {Object.entries(OFFERS).map(([key, offer], i) => (
                <span key={key}>
                    {i > 0 ? ' · ' : ''}
                    <img className="sbb-picto" src={offer.icon} alt="" /> {offer.label.toLowerCase()}
                </span>
            ))}
        </p>
    );
}

export function FormationStatus({
    formation,
    onCheckAgain,
}: {
    formation: FormationResponse;
    onCheckAgain?: () => void;
}) {
    switch (formation.status) {
        case 'pending':
            return (
                <p className="text-muted">
                    The formation is fetched on request and should be available from{' '}
                    {formation.availableFrom ? formatDateTimeDisplay(formation.availableFrom) : 'soon'}.{' '}
                    {onCheckAgain && (
                        <button type="button" className="btn btn-link btn-sm" onClick={onCheckAgain}>
                            Check again
                        </button>
                    )}
                </p>
            );
        case 'none':
            return <p className="text-muted">The railway gives no formation for this trip.</p>;
        case 'unsupported':
            return (
                <p className="text-muted">
                    Formations are only available for trains of the participating railways, not for this kind of
                    vehicle.
                </p>
            );
        case 'unknown':
            return (
                <p className="text-muted">
                    This trip is not in the timetable (e.g. a replacement service), so there is no formation.
                </p>
            );
        default:
            return null;
    }
}
