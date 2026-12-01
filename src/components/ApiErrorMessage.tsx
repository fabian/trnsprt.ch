import { ApiError } from '../api/transport';

export default function ApiErrorMessage({ error }: { error: Error }) {
    if (error instanceof ApiError && error.status < 500) {
        return (
            <>
                <p>An error occured. Please try again later.</p>
                <p className="text-muted">{error.detail ?? error.message}</p>
            </>
        );
    }
    return (
        <>
            <p>There was an error connecting to the Transport API. Please try again later.</p>
            <p className="text-muted">{error.message}</p>
        </>
    );
}
