import { createFileRoute, redirect } from '@tanstack/react-router';
export const Route = createFileRoute('/events/fc-bayern-munchen-vs-afc-ajax/seats')({ beforeLoad: () => { throw redirect({ to: '/', hash: 'tickets' }); } });
