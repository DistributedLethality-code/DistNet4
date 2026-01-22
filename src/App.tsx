import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Outreach from './pages/Outreach';
import Meetings from './pages/Meetings';
import Rooms from './pages/Rooms';
import Coverage from './pages/Coverage';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="outreach" element={<Outreach />} />
        <Route path="meetings" element={<Meetings />} />
        <Route path="rooms" element={<Rooms />} />
        <Route path="coverage" element={<Coverage />} />
      </Route>
    </Routes>
  );
}

export default App;
