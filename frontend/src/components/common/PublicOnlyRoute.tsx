import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import type { PropsWithChildren } from 'react';

export const PublicOnlyRoute = ({ children }: PropsWithChildren) => {
  const { user } = useAuth();
  const location = useLocation();
  const isLandingSectionNavigation = ['#features', '#how-it-works', '#pricing'].includes(location.hash);

  if (user && !isLandingSectionNavigation) {
    return <Navigate to={user.isDemo ? '/demo' : '/dashboard'} replace />;
  }

  return children ? children : <Outlet />;
};
