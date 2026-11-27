import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './AuthProvider';
import { LoadingScreen } from '../components/status';

/** Signed-in members only. Sends guests to /login and un-onboarded members to /onboarding. */
export function RequireAuth({ children, allowUnonboarded = false }: { children: ReactNode; allowUnonboarded?: boolean }) {
  const { loading, user, profile, profileLoading } = useAuth();
  const location = useLocation();
  if (loading || profileLoading) return <LoadingScreen />;
  // Guests landing on "/" see the marketing page; deep links go to login and come back after.
  if (!user)
    return location.pathname === '/' ? (
      <Navigate to="/landing" replace />
    ) : (
      <Navigate to="/login" replace state={{ from: location.pathname }} />
    );
  if (!allowUnonboarded && profile && !profile.onboarded) return <Navigate to="/onboarding" replace />;
  return <>{children}</>;
}

/** Admins only; members are sent home. */
export function RequireAdmin({ children }: { children: ReactNode }) {
  const { loading, user, isAdmin, profileLoading } = useAuth();
  if (loading || profileLoading) return <LoadingScreen />;
  if (!user) return <Navigate to="/login" replace state={{ from: '/admin' }} />;
  if (!isAdmin) return <Navigate to="/" replace />;
  return <>{children}</>;
}

/** Guest-only pages (login): signed-in users go to where they came from, or home. */
export function GuestOnly({ children }: { children: ReactNode }) {
  const { loading, user } = useAuth();
  const location = useLocation();
  if (loading) return <LoadingScreen />;
  if (user) return <Navigate to={(location.state as { from?: string } | null)?.from ?? '/'} replace />;
  return <>{children}</>;
}
