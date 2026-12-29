import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { LabDataProvider } from './context/LabDataContext';
import ErrorBoundary from './components/common/ErrorBoundary';
import AppLayout from './components/common/AppLayout';
import ProtectedRoute from './components/common/ProtectedRoute';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import ForgotPassword from './components/auth/ForgotPassword';
import ResetPassword from './components/auth/ResetPassword';
import LabCanvas from './components/lab3d/LabCanvas';
import DashboardRouter from './components/dashboard/DashboardRouter';
import InventoryPage from './components/dashboard/InventoryPage';
import TicketsPage from './components/dashboard/TicketsPage';
import UsersPage from './components/dashboard/UsersPage';

export default function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <AuthProvider>
          <LabDataProvider>
            <BrowserRouter>
              <Routes>
                {/* Public Minimal Auth Routes */}
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />

                {/* 3D Interactive Lab Twin */}
                <Route
                  path="/lab3d"
                  element={
                    <ProtectedRoute>
                      <AppLayout fullBleed>
                        <ErrorBoundary>
                          <LabCanvas />
                        </ErrorBoundary>
                      </AppLayout>
                    </ProtectedRoute>
                  }
                />

                {/* Role-Based Dashboard */}
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute>
                      <AppLayout>
                        <DashboardRouter />
                      </AppLayout>
                    </ProtectedRoute>
                  }
                />

                {/* Hardware Inventory & Checkout */}
                <Route
                  path="/inventory"
                  element={
                    <ProtectedRoute>
                      <AppLayout>
                        <InventoryPage />
                      </AppLayout>
                    </ProtectedRoute>
                  }
                />

                {/* Maintenance Tickets */}
                <Route
                  path="/tickets"
                  element={
                    <ProtectedRoute>
                      <AppLayout>
                        <TicketsPage />
                      </AppLayout>
                    </ProtectedRoute>
                  }
                />

                {/* Users & Permissions */}
                <Route
                  path="/users"
                  element={
                    <ProtectedRoute>
                      <AppLayout>
                        <UsersPage />
                      </AppLayout>
                    </ProtectedRoute>
                  }
                />

                {/* Default Routes */}
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
              </Routes>
            </BrowserRouter>
          </LabDataProvider>
        </AuthProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
}
