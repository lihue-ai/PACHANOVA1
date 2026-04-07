import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Landing from './components/Landing';
import Dashboard from './components/Dashboard';
import Portfolio from './components/Portfolio';
import KYC from './components/KYC';
import Explorer3D from './components/Explorer3D';
import AdminDashboard from './components/AdminDashboard';
import Certificate from './components/Certificate';
import Login from './components/Login';
import SecondaryMarket from './components/SecondaryMarket';
import Support from './components/Support';
import Settings from './components/Settings';
import Onboarding from './components/Onboarding';

function PrivateRoute({ children, noLayout = false }: { children: React.ReactNode, noLayout?: boolean }) {
  const { user, profile, loading } = useAuth();
  
  if (loading) return null;
  if (!user) return <Navigate to="/login" />;
  
  // Redirect to dashboard if onboarding is complete
  if (profile?.onboardingComplete && window.location.pathname === '/onboarding') {
    return <Navigate to="/dashboard" />;
  }
  
  // Redirect to onboarding if not complete
  if (profile && !profile.onboardingComplete && window.location.pathname !== '/onboarding') {
    return <Navigate to="/onboarding" />;
  }
  
  if (noLayout) return <>{children}</>;
  return <Layout>{children}</Layout>;
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user, profile, loading } = useAuth();
  
  if (loading) return null;
  if (!user) return <Navigate to="/login" />;
  if (profile?.role !== 'admin') return <Navigate to="/dashboard" />;
  
  return <Layout>{children}</Layout>;
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route 
            path="/onboarding" 
            element={
              <PrivateRoute noLayout>
                <Onboarding />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/dashboard" 
            element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/certificate/:txId" 
            element={
              <PrivateRoute>
                <Certificate />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/admin" 
            element={
              <AdminRoute>
                <AdminDashboard />
              </AdminRoute>
            } 
          />
          <Route 
            path="/explorer" 
            element={
              <PrivateRoute>
                <Explorer3D />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/portfolio" 
            element={
              <PrivateRoute>
                <Portfolio />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/secondary-market" 
            element={
              <PrivateRoute>
                <SecondaryMarket />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/kyc" 
            element={
              <PrivateRoute>
                <KYC />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/support" 
            element={
              <PrivateRoute>
                <Support />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/settings" 
            element={
              <PrivateRoute>
                <Settings />
              </PrivateRoute>
            } 
          />
          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

