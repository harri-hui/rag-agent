import { createRootRouteWithContext } from '@tanstack/react-router';
import type { QueryClient } from '@tanstack/react-query';
import App from '../App';
import {
  RouteError,
  RouteNotFound,
  RoutePending,
} from '../components/route-feedback';

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()(
  {
    component: App,
    errorComponent: RouteError,
    notFoundComponent: RouteNotFound,
    pendingComponent: RoutePending,
  },
);
