// The API returns Swiss local times with a numeric offset ("2026-12-01T18:31:00+0100");
// Date does not parse "+0100" in every browser, so normalize to "+01:00".
export function parseApiDate(value: string): Date {
    return new Date(value.replace(/([+-]\d{2})(\d{2})$/, '$1:$2'));
}

const TIME_ZONE = 'Europe/Zurich';

const timeFormatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: TIME_ZONE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
});

const dateTimeFormatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
});

const dateFormatter = new Intl.DateTimeFormat('de-CH', {
    timeZone: TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
});

function formatInZurich(date: Date): string {
    const parts = Object.fromEntries(
        dateTimeFormatter.formatToParts(date).map((p) => [p.type, p.value]),
    ) as Record<string, string>;
    return `${parts.year}-${parts.month}-${parts.day} ${parts.hour}:${parts.minute}`;
}

export function formatTime(value: string | null): string {
    if (!value) return '';
    return timeFormatter.format(parseApiDate(value));
}

// "2026-12-01T18:31:00+0100" -> "2026-12-01 18:31" (Zurich wall time)
export function formatDateTime(value: string | null): string {
    if (!value) return '';
    return formatInZurich(parseApiDate(value));
}

export function formatDate(value: string | null): string {
    if (!value) return '';
    const date = value.length === 10 ? value + 'T12:00:00+0100' : value;
    return dateFormatter.format(parseApiDate(date));
}

export function formatDateTimeDisplay(value: string | null): string {
    if (!value) return '';
    return `${formatDate(value)} ${formatTime(value)}`;
}

// Current Zurich wall time in API datetime format ("YYYY-MM-DD HH:mm")
export function nowDateTime(): string {
    return formatInZurich(new Date());
}

// "00d03:45:00" -> "3:45′", "01d02:05:00" -> "1d2:05′"
export function formatDuration(duration: string): string {
    const days = Number(duration.slice(0, 2));
    const hours = duration.slice(3, 5).replace(/^0+/, '') || '0';
    const minutes = duration.slice(6, 8);
    return (days > 0 ? `${days}d` : '') + `${hours}:${minutes}′`;
}

// Route/query datetime ("YYYY-MM-DD HH:mm", maybe with "T") -> <input type="datetime-local"> value
export function toInputValue(datetime: string): string {
    return datetime.replace(' ', 'T').slice(0, 16);
}

// <input type="datetime-local"> value -> API datetime format
export function toApiDateTime(input: string): string {
    return input.replace('T', ' ');
}
