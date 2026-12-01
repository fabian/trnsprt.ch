import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import ConnectionsPage from './pages/ConnectionsPage';
import NotFoundPage from './pages/NotFoundPage';
import StationboardPage from './pages/StationboardPage';
import TripPage from './pages/TripPage';

export default function App() {
    return (
        <Layout>
            <Routes>
                <Route path="/" element={<ConnectionsPage />} />
                <Route path="/c" element={<ConnectionsPage />} />
                <Route path="/to/:to/from/:from/at/:at" element={<ConnectionsPage />} />
                <Route path="/from/:from/to/:to/at/:at" element={<ConnectionsPage />} />
                <Route path="/to/:to/from/:from" element={<ConnectionsPage />} />
                <Route path="/from/:from/to/:to" element={<ConnectionsPage />} />
                <Route path="/to/:to/at/:at" element={<ConnectionsPage />} />
                <Route path="/to/:to" element={<ConnectionsPage />} />
                <Route path="/from/:from/at/:at" element={<ConnectionsPage />} />
                <Route path="/from/:from" element={<ConnectionsPage />} />
                <Route path="/s" element={<StationboardPage />} />
                <Route path="/t" element={<TripPage />} />
                <Route path="/t/:id" element={<TripPage />} />
                <Route path="*" element={<NotFoundPage />} />
            </Routes>
        </Layout>
    );
}
