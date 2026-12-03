import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import type { PropsWithChildren } from 'react';

export const DemoRoute = ({ children }: PropsWithChildren) => {
  const { user, verifying } = useAuth();

  if (!user && !verifying) return <Navigate to="/login" replace />;
  if (user && !user.isDemo) return <Navigate to="/dashboard" replace />;

  return children ? children : <Outlet />;
};
