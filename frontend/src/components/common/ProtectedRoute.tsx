import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import type { PropsWithChildren } from 'react';

export const ProtectedRoute = ({ children }: PropsWithChildren) => {
  const { user, verifying } = useAuth();

  if (!user && !verifying) {
    return <Navigate to="/login" replace />;
  }
  if (user?.isDemo) return <Navigate to="/demo" replace />;

  return children ? children : <Outlet />;
};
