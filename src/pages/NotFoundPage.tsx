import { useEffect } from 'react';

export default function NotFoundPage() {
    useEffect(() => {
        document.title = '404 Not Found';
    }, []);

    return <p>404 Not Found</p>;
}
