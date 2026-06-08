import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Sidebar         from './components/Sidebar';
import Login           from './pages/Login';
import Dashboard       from './pages/Dashboard';
import RoutesMgmt      from './pages/Routes';
import RouteMap        from './pages/RouteMap';
import Schedules       from './pages/Schedules';
import Drivers         from './pages/Drivers';
import Vehicles        from './pages/Vehicles';
import FuelMaintenance from './pages/FuelMaintenance';
import Reporting       from './pages/Reporting';
import './index.css';

function PrivateLayout({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100vh', color:'#718096' }}>Loading...</div>;
  if (!user)   return <Navigate to="/login" replace />;
  return (
    <div className="layout">
      <Sidebar />
      <div className="main-content">{children}</div>
    </div>
  );
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  return user ? <Navigate to="/dashboard" replace /> : children;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login"            element={<PublicRoute><Login /></PublicRoute>} />
          <Route path="/dashboard"        element={<PrivateLayout><Dashboard /></PrivateLayout>} />
          <Route path="/routes"           element={<PrivateLayout><RoutesMgmt /></PrivateLayout>} />
          <Route path="/route-map"        element={<PrivateLayout><RouteMap /></PrivateLayout>} />
          <Route path="/schedules"        element={<PrivateLayout><Schedules /></PrivateLayout>} />
          <Route path="/drivers"          element={<PrivateLayout><Drivers /></PrivateLayout>} />
          <Route path="/vehicles"         element={<PrivateLayout><Vehicles /></PrivateLayout>} />
          <Route path="/fuel-maintenance" element={<PrivateLayout><FuelMaintenance /></PrivateLayout>} />
          <Route path="/reporting"        element={<PrivateLayout><Reporting /></PrivateLayout>} />
          <Route path="*"                 element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
