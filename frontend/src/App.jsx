import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

// Layouts
import MainLayout from './layouts/MainLayout';

// Pages
import Login from './pages/auth/Login';
import Signup from './pages/auth/Signup';
import Dashboard from './pages/common/Dashboard';
import MyTasks from './pages/employee/MyTasks';
import MyProjects from './pages/employee/MyProjects';
import Attendance from './pages/employee/Attendance';
import Leave from './pages/employee/Leave';

import Projects from './pages/manager/Projects';
import ProjectDetail from './pages/manager/ProjectDetail';
import Team from './pages/manager/Team';
import LeaveApprovals from './pages/manager/LeaveApprovals';
import Clients from './pages/manager/Clients';

import Employees from './pages/hr/Employees';
import Payroll from './pages/hr/Payroll';
import Departments from './pages/hr/Departments';
import Reports from './pages/hr/Reports';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();
  
  if (loading) return <div className="flex h-screen items-center justify-center">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Signup />} />
      
      <Route path="/" element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        
        {/* Employee & Shared Routes */}
        <Route path="my-tasks" element={<MyTasks />} />
        <Route path="my-projects" element={<MyProjects />} />
        <Route path="attendance" element={<Attendance />} />
        <Route path="leave" element={<Leave />} />

        {/* Manager Routes */}
        <Route path="projects" element={<ProtectedRoute allowedRoles={['manager', 'hr']}><Projects /></ProtectedRoute>} />
        <Route path="projects/:id" element={<ProtectedRoute allowedRoles={['manager', 'hr']}><ProjectDetail /></ProtectedRoute>} />
        <Route path="team" element={<ProtectedRoute allowedRoles={['manager']}><Team /></ProtectedRoute>} />
        <Route path="leave-approvals" element={<ProtectedRoute allowedRoles={['manager', 'hr']}><LeaveApprovals /></ProtectedRoute>} />
        <Route path="clients" element={<ProtectedRoute allowedRoles={['manager', 'hr']}><Clients /></ProtectedRoute>} />

        {/* HR Routes */}
        <Route path="employees" element={<ProtectedRoute allowedRoles={['hr']}><Employees /></ProtectedRoute>} />
        <Route path="payroll" element={<ProtectedRoute allowedRoles={['hr']}><Payroll /></ProtectedRoute>} />
        <Route path="departments" element={<ProtectedRoute allowedRoles={['hr']}><Departments /></ProtectedRoute>} />
        <Route path="reports" element={<ProtectedRoute allowedRoles={['hr', 'manager']}><Reports /></ProtectedRoute>} />
      </Route>
    </Routes>
  );
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster position="top-right" />
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
