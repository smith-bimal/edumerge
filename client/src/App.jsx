import { Routes, Route, Navigate, useNavigate } from 'react-router';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import MasterSetup from './pages/MasterSetup';
import SeatMatrix from './pages/SeatMatrix';
import Applicants from './pages/Applicants';
import Admissions from './pages/Admissions';
import { useAuth } from './hooks/useAuth';
import { useEffect } from 'react';

const RoleRoute = ({ children, allowedRoles }) => {
  const { role } = useAuth();
  const safeRole = role || 'admin'; // fallback
  
  if (!allowedRoles.includes(safeRole)) {
    return <Navigate to="/dashboard" replace />;
  }
  
  return children;
};

function App() {
  const { token } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if(!token){
      navigate('/login');
    }
  }, [token, navigate]);

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      
      {/* Protected Routes enclosed in Layout */}
      <Route path="/" element={<Layout />}>
        {/* Redirect root to dashboard */}
        <Route index element={<Navigate to="/dashboard" replace />} />
        
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="master-setup" element={
          <RoleRoute allowedRoles={['admin']}>
            <MasterSetup />
          </RoleRoute>
        } />
        <Route path="seat-matrix" element={
          <RoleRoute allowedRoles={['admin']}>
            <SeatMatrix />
          </RoleRoute>
        } />
        <Route path="applicants" element={<Applicants />} />
        <Route path="admissions" element={<Admissions />} />
      </Route>

      {/* Fallback route */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default App;
