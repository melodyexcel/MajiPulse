import {
  Routes,
  Route,
  Outlet
} from 'react-router-dom';

import Sidebar from './components/Sidebar';

import Dashboard from './pages/Dashboard';
import Reports from './pages/Reports';
import WaterPoints from './pages/WaterPoints';
import Vendors from './pages/Vendors';
import Login from './pages/Login';
import VendorRegister from './pages/VendorRegister';
import VendorDashboard from './pages/VendorDashboard';
import NeighbourhoodComparison from './pages/NeighbourhoodComparison';
import Register from './pages/Register';

function Layout() {
  return (
    <div className="app">
      <Sidebar />

      <main className="main-content">
        <Outlet />

        <footer>
          MajiPulse © 2026 · Water Intelligence for Everyone.
        </footer>
      </main>
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="reports" element={<Reports />} />
        <Route path="water-points" element={<WaterPoints />} />
        <Route path="vendors" element={<Vendors />} />
        <Route path="/login" element={<Login />} />
        <Route path="/vendor-register" element={<VendorRegister />} />
        <Route path="/vendor-dashboard" element={<VendorDashboard />} />
        <Route path="/comparison" element={<NeighbourhoodComparison />} />
        <Route path="/register" element={<Register />} />
      </Route>
    </Routes>
  );
}

export default App;
