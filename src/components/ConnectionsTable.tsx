import type { Connection, Section } from '../api/types';
import { formatDuration, formatTime } from '../lib/format';
import JourneyBadge from './JourneyBadge';
import Occupancy from './Occupancy';
import { Delay, LocationLink, Platform, stopId } from './Stop';

interface ConnectionsTableProps {
    connections: Connection[];
    expanded: number | null;
    onToggle: (index: number) => void;
}

function SectionRows({ section, expanded }: { section: Section; expanded: boolean }) {
    const hidden = expanded ? undefined : { display: 'none' };
    return (
        <>
            <tr className="section" style={hidden}>
                <td rowSpan={2}>
                    <span className="departure">
                        {formatTime(section.departure.departure)}
                        <Delay delay={section.departure.delay} />
                    </span>
                </td>
                <td>
                    <LocationLink point={section.departure} datetime={section.departure.departure} />
                </td>
                <td>
                    <Platform point={section.departure} />
                </td>
            </tr>
            <tr className="section" style={hidden}>
                <td style={{ borderTop: 0, padding: '4px 8px' }}>
                    <JourneyBadge
                        bg={section.journey?.bg}
                        fg={section.journey?.fg}
                        trip={section.journey?.trip}
                        from={stopId(section.departure)}
                        to={stopId(section.arrival)}
                    >
                        {section.journey ? (
                            <>
                                {section.journey.category} {section.journey.number}
                            </>
                        ) : (
                            'Walk'
                        )}
                    </JourneyBadge>
                </td>
                <td style={{ borderTop: 0, padding: '4px 8px' }}>
                    {section.journey ? <Occupancy level={section.journey.capacity2nd} /> : null}
                </td>
            </tr>
            <tr className="section" style={hidden}>
                <td style={{ borderTop: 0 }}>
                    <span className="arrival">
                        {formatTime(section.arrival.arrival)}
                        <Delay delay={section.arrival.delay} />
                    </span>
                </td>
                <td style={{ borderTop: 0 }}>
                    <LocationLink point={section.arrival} datetime={section.arrival.arrival} />
                </td>
                <td style={{ borderTop: 0 }}>
                    <Platform point={section.arrival} />
                </td>
            </tr>
        </>
    );
}

export default function ConnectionsTable({ connections, expanded, onToggle }: ConnectionsTableProps) {
    return (
        <table className="table connections">
            <colgroup>
                <col width="20%" />
                <col width="57%" />
                <col width="23%" />
            </colgroup>
            <thead>
                <tr>
                    <th>Time</th>
                    <th>Journey</th>
                    <th>
                        <span className="visible-xs-inline">Pl.</span>
                        <span className="hidden-xs">Platform</span>
                    </th>
                </tr>
            </thead>
            {connections.map((connection, index) => {
                const c = index + 1;
                const isExpanded = expanded === c;
                return (
                    <tbody key={c}>
                        <tr
                            className="connection"
                            style={isExpanded ? { display: 'none' } : undefined}
                            onClick={() => onToggle(c)}
                        >
                            <td>
                                <span className="departure">
                                    {formatTime(connection.from.departure)}
                                    <Delay delay={connection.from.delay} />
                                </span>
                                <br />
                                <span className="arrival">
                                    {formatTime(connection.to.arrival)}
                                    <Delay delay={connection.to.delay} />
                                </span>
                            </td>
                            <td>
                                {formatDuration(connection.duration)}
                                <br />
                                {connection.sections.map((section, i) =>
                                    section.journey ? (
                                        <JourneyBadge key={i} bg={section.journey.bg} fg={section.journey.fg}>
                                            {section.journey.category}
                                        </JourneyBadge>
                                    ) : null,
                                )}
                            </td>
                            <td>
                                <Platform point={connection.from} />
                                <br />
                                <Occupancy level={connection.capacity2nd} />
                            </td>
                        </tr>
                        {connection.sections.map((section, i) => (
                            <SectionRows key={i} section={section} expanded={isExpanded} />
                        ))}
                        <tr className="section" style={isExpanded ? undefined : { display: 'none' }}>
                            <td>&nbsp;</td>
                            <td>{formatDuration(connection.duration)}</td>
                            <td>&nbsp;</td>
                        </tr>
                    </tbody>
                );
            })}
        </table>
    );
}
