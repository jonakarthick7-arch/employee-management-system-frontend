// App.js — Root component. Sets up all routes and page layout.
// React Router handles navigation without full page reloads.

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import './styles/App.css';

// Import pages
import Login       from './pages/Login';
import Dashboard   from './pages/Dashboard';
import EmployeeList from './pages/EmployeeList';
import AddEmployee from './pages/AddEmployee';
import EditEmployee from './pages/EditEmployee';

// Import layout
import Sidebar from './components/Sidebar';

// ---------------------------------------------------------------
// ProtectedRoute — wraps pages that require login.
// If the user is not logged in, redirect them to /login.
// ---------------------------------------------------------------
function ProtectedRoute({ children }) {
  const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
  return isLoggedIn ? children : <Navigate to="/login" replace />;
}

// ---------------------------------------------------------------
// AppLayout — sidebar + main content wrapper for protected pages.
// ---------------------------------------------------------------
function AppLayout({ children }) {
  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        {children}
      </main>
    </div>
  );
}

// ---------------------------------------------------------------
// App — registers all routes.
// ---------------------------------------------------------------
function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Public route — no sidebar */}
        <Route path="/login" element={<Login />} />

        {/* Default redirect: "/" → "/dashboard" */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        {/* Protected routes — wrapped in sidebar layout */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <AppLayout><Dashboard /></AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/employees"
          element={
            <ProtectedRoute>
              <AppLayout><EmployeeList /></AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/employees/add"
          element={
            <ProtectedRoute>
              <AppLayout><AddEmployee /></AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/employees/edit/:id"
          element={
            <ProtectedRoute>
              <AppLayout><EditEmployee /></AppLayout>
            </ProtectedRoute>
          }
        />

        {/* Catch-all: redirect unknown URLs to dashboard */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
