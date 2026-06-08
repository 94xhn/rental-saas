import Taro from '@tarojs/taro';
import type { Lease, Room } from './types';

// H5 走 devServer 代理；微信小程序需在 .env 用 TARO_APP_API 配后端域名（且加入合法域名白名单）
const BASE = process.env.TARO_APP_API || '/api';

async function request<T>(method: keyof typeof Taro.request, url: string, data?: unknown): Promise<T> {
  const res = await Taro.request({
    url: `${BASE}${url}`,
    method: method as any,
    data: data as any,
    header: { 'content-type': 'application/json' },
  });
  if (res.statusCode >= 400) {
    throw new Error(`${url} -> ${res.statusCode}`);
  }
  return res.data as T;
}

export const api = {
  rooms: {
    list: () => request<Room[]>('GET', '/rooms'),
  },
  leases: {
    list: () => request<Lease[]>('GET', '/leases'),
    get: (id: string) => request<Lease>('GET', `/leases/${id}`),
    sign: (id: string) => request<Lease>('POST', `/leases/${id}/sign`),
  },
  bills: {
    pay: (id: string) => request('POST', `/bills/${id}/pay`, {}),
  },
  repairs: {
    create: (data: { roomId: string; tenantId: string; title: string; description?: string }) =>
      request('POST', '/repairs', data),
  },
};
