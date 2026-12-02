import high from '@sbb-esta/icons/icons/utilization-high.svg?url';
import low from '@sbb-esta/icons/icons/utilization-low.svg?url';
import medium from '@sbb-esta/icons/icons/utilization-medium.svg?url';

const LEVELS: Record<number, { icon: string; label: string }> = {
    1: { icon: low, label: 'low' },
    2: { icon: medium, label: 'medium' },
    3: { icon: high, label: 'high' },
};

export default function Occupancy({ level }: { level?: number | null }) {
    const occupancy = level ? LEVELS[level] : undefined;
    if (!occupancy) {
        return null;
    }
    const label = `Expected occupancy 2nd class: ${occupancy.label}`;
    return <img className="occupancy" src={occupancy.icon} alt={label} title={label} />;
}
