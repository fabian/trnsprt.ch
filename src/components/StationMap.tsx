import { useEffect, useRef } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import type { Coordinate } from '../api/types';

// Public (pk.) Mapbox token.
const MAPBOX_TOKEN = 'pk.eyJ1IjoiZXF1aXZhbGVuY2UiLCJhIjoiMFBRTUluVSJ9.7uRExGiymnKgvKfN9LvaMw';

export default function StationMap({ coordinate }: { coordinate: Coordinate }) {
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!containerRef.current) return;
        mapboxgl.accessToken = MAPBOX_TOKEN;
        const map = new mapboxgl.Map({
            container: containerRef.current,
            style: 'mapbox://styles/mapbox/streets-v12',
            center: [coordinate.y, coordinate.x],
            zoom: 14,
        });
        map.addControl(new mapboxgl.NavigationControl({ showCompass: false }));
        new mapboxgl.Marker({ color: '#AF1E3A' }).setLngLat([coordinate.y, coordinate.x]).addTo(map);
        return () => map.remove();
    }, [coordinate.x, coordinate.y]);

    return <div id="stationboard-map" ref={containerRef} />;
}
