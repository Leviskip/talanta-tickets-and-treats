import { queryOptions } from '@tanstack/react-query';
import { getCatalog, getAdminCatalog } from './ticketing.functions';
export { ticketQuote } from './ticketing-rules';

export const catalogOptions = () => queryOptions({ queryKey: ['ticket-catalog'], queryFn: () => getCatalog(), staleTime: 0 });
export const adminOptions = () => queryOptions({ queryKey: ['admin-catalog'], queryFn: () => getAdminCatalog(), staleTime: 0 });
export const kes = (value: number) => `KSh ${value.toLocaleString('en-KE')}`;
