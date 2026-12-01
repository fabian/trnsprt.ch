import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

export default function Layout({ children }: { children: ReactNode }) {
    return (
        <>
            <header className="hidden-xs">
                <div className="container">
                    <h1>
                        <Link to="/">Swiss Public Transport</Link>
                    </h1>
                </div>
            </header>
            <div className="container">
                {children}
                <div className="footer">
                    <hr />
                    <p className="text-muted">
                        trnsprt.ch – <a href="https://github.com/fabian/trnsprt.ch">Source Code</a>
                        <br />
                        Powered by <a href="https://transport.opendata.ch/">Transport API</a>
                    </p>
                </div>
            </div>
        </>
    );
}
