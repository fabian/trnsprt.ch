import { useEffect, useRef, useState } from 'react';
import { locations } from '../api/transport';

interface StationInputProps {
    name: string;
    value: string;
    placeholder?: string;
    tabIndex?: number;
    autoFocus?: boolean;
    onChange: (value: string) => void;
}

export default function StationInput({ name, value, placeholder, tabIndex, autoFocus, onChange }: StationInputProps) {
    const [suggestions, setSuggestions] = useState<string[]>([]);
    const [open, setOpen] = useState(false);
    const [active, setActive] = useState(0);
    const [focused, setFocused] = useState(false);
    const abortRef = useRef<AbortController | null>(null);
    const chosenRef = useRef<string | null>(null);

    useEffect(() => {
        const chosen = value === chosenRef.current;
        if (!chosen) chosenRef.current = null;
        if (!focused || value.length < 2 || chosen) {
            abortRef.current?.abort();
            setSuggestions([]);
            setOpen(false);
            return;
        }
        abortRef.current?.abort();
        const controller = new AbortController();
        abortRef.current = controller;
        const timer = setTimeout(() => {
            locations({ query: value, type: 'station' }, controller.signal)
                .then((data) => {
                    if (data.stations.length === 1 && data.stations[0].name === value) {
                        setSuggestions([]);
                        setOpen(false);
                    } else {
                        setSuggestions(data.stations.map((s) => s.name));
                        setActive(0);
                        setOpen(true);
                    }
                })
                .catch((error: Error) => {
                    if (error.name !== 'AbortError') {
                        setSuggestions([]);
                    }
                });
        }, 150);
        return () => clearTimeout(timer);
    }, [value, focused]);

    const choose = (suggestion: string) => {
        chosenRef.current = suggestion;
        onChange(suggestion);
        setOpen(false);
        setSuggestions([]);
    };

    return (
        <div className="station-combobox">
            <input
                type="text"
                className="form-control"
                name={name}
                value={value}
                placeholder={placeholder}
                tabIndex={tabIndex}
                autoComplete="off"
                autoCapitalize="on"
                autoFocus={autoFocus}
                onChange={(e) => onChange(e.target.value)}
                onFocus={(e) => {
                    setFocused(true);
                    e.target.select();
                }}
                onKeyDown={(e) => {
                    if (!open || suggestions.length === 0) return;
                    if (e.key === 'ArrowDown') {
                        e.preventDefault();
                        setActive((a) => (a + 1) % suggestions.length);
                    } else if (e.key === 'ArrowUp') {
                        e.preventDefault();
                        setActive((a) => (a - 1 + suggestions.length) % suggestions.length);
                    } else if (e.key === 'Enter' && suggestions[active]) {
                        e.preventDefault();
                        choose(suggestions[active]);
                    } else if (e.key === 'Escape') {
                        setOpen(false);
                    }
                }}
                onBlur={() => {
                    setFocused(false);
                    setTimeout(() => setOpen(false), 150);
                }}
            />
            {open && suggestions.length > 0 && (
                <ul className="list-group station-suggestions">
                    {suggestions.map((suggestion, i) => (
                        <li
                            key={suggestion}
                            className={`list-group-item${i === active ? ' active' : ''}`}
                            onMouseDown={(e) => {
                                e.preventDefault();
                                choose(suggestion);
                            }}
                        >
                            {suggestion}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
