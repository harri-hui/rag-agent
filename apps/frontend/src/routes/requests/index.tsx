import { createFileRoute } from '@tanstack/react-router';
import RequestsPage from '../../pages/requests';

export const Route = createFileRoute('/requests/')({ component: RequestsPage });
