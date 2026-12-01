import type { ReactNode } from 'react';

export default function JourneyBadge({ bg, fg, children }: { bg?: string; fg?: string; children: ReactNode }) {
    return (
        <span className="journey-line" style={{ backgroundColor: bg || '#ddd', color: fg || '#555' }}>
            {children}
        </span>
    );
}
