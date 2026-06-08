import axios from 'axios';
import type { Building, Lease, Room, Tenant } from '../types';

const http = axios.create({ baseURL: '/api' });

export interface CreateLeaseInput {
  roomId: string;
  tenantId: string;
  startDate: string;
  endDate: string;
  monthlyRent: number;
  deposit: number;
  paymentCycle: string;
  billingDayMode: string;
}

export const api = {
  buildings: {
    list: () => http.get<Building[]>('/buildings').then((r) => r.data),
    create: (data: { name: string; address?: string }) =>
      http.post<Building>('/buildings', data).then((r) => r.data),
  },
  rooms: {
    list: () => http.get<Room[]>('/rooms').then((r) => r.data),
    create: (data: { buildingId: string; roomNo: string; baseRent: number; area?: number }) =>
      http.post<Room>('/rooms', data).then((r) => r.data),
  },
  tenants: {
    list: () => http.get<Tenant[]>('/tenants').then((r) => r.data),
    create: (data: { name: string; phone: string; idCardNo?: string }) =>
      http.post<Tenant>('/tenants', data).then((r) => r.data),
  },
  leases: {
    list: () => http.get<Lease[]>('/leases').then((r) => r.data),
    get: (id: string) => http.get<Lease>(`/leases/${id}`).then((r) => r.data),
    create: (data: CreateLeaseInput) => http.post<Lease>('/leases', data).then((r) => r.data),
    regenerate: (id: string) =>
      http.post<{ created: number }>(`/leases/${id}/regenerate-bills`).then((r) => r.data),
  },
  bills: {
    pay: (id: string, data: { amount?: number } = {}) =>
      http.post(`/bills/${id}/pay`, data).then((r) => r.data),
  },
};
