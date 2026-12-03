import React, { createContext, useContext, useMemo, useState } from 'react';
import { authStore, clearSession } from '../data/auth';
import type { Route } from './types';

interface Nav {
  route: Route;
  navigate: (r: Route) => void;
}

const PUBLIC_ROUTES = new Set<Route>(['signin', 'signup1', 'forgot1', 'forgot2', 'forgot3', 'forgot4', 'changepw1', 'changepw2']);

const Ctx = createContext<Nav>({ route: 'home', navigate: () => {} });

export function NavigationProvider({ children }: { children: React.ReactNode }) {
  const [route, setRoute] = useState<Route>('signin');
  const value = useMemo<Nav>(() => ({
    route,
    navigate: (next: Route) => {
      if (next === 'signin') clearSession();
      setRoute(authStore.token || PUBLIC_ROUTES.has(next) ? next : 'signin');
    },
  }), [route]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useNavigation = () => useContext(Ctx);