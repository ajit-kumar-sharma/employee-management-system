import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import AppShell from './components/AppShell';
import Dashboard from './pages/Dashboard';
import Employees from './pages/Employees';
import EmployeeForm from './pages/EmployeeForm';
import EmployeeProfile from './pages/EmployeeProfile';
import Login from './pages/Login';
import WorkspacePages from './pages/WorkspacePages';

function ProtectedLayout() {
  const { isAuthenticated, auth, logout } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    if (auth) logout();
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route element={<ProtectedLayout />}>
        <Route element={<AppShell />}>
          <Route index element={<Dashboard />} />
          <Route path="employees" element={<Employees />} />
          <Route path="employees/new" element={<EmployeeForm />} />
          <Route path="employees/:id/edit" element={<EmployeeForm />} />
          <Route path="employees/:id" element={<EmployeeProfile />} />
          <Route path="departments" element={<WorkspacePages type="departments" />} />
          <Route path="attendance" element={<WorkspacePages type="attendance" />} />
          <Route path="leave" element={<WorkspacePages type="leave" />} />
          <Route path="payroll" element={<WorkspacePages type="payroll" />} />
          <Route path="performance" element={<WorkspacePages type="performance" />} />
          <Route path="reports" element={<WorkspacePages type="reports" />} />
          <Route path="settings" element={<WorkspacePages type="settings" />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
