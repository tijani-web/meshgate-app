// lib/api.ts — MeshGate API client
import axios from 'axios';
import type {
  User,
  Queue,
  Subscription,
  Notification,
  EurekaResponse,
  ServiceCard,
  DashboardStats,
} from './types';

// ── Axios instances ──────────────────────────────────────────────────────────

export const gatewayApi = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_GATEWAY || 'http://localhost/api/v1',
  headers: { 'Content-Type': 'application/json' },
  timeout: 10_000,
});

export const eurekaApi = axios.create({
  baseURL: process.env.NEXT_PUBLIC_EUREKA_URL || 'http://localhost/eureka',
  headers: { Accept: 'application/json' },
  timeout: 10_000,
});

export const rabbitApi = axios.create({
  baseURL: process.env.NEXT_PUBLIC_RABBITMQ_URL || 'http://localhost/rabbitmq',
  auth: {
    username: process.env.NEXT_PUBLIC_RABBITMQ_USER || 'guest',
    password: process.env.NEXT_PUBLIC_RABBITMQ_PASS || 'guest',
  },
  timeout: 10_000,
});

// ── Response interceptors (global error logging) ──────────────────────────────

[gatewayApi, eurekaApi, rabbitApi].forEach((instance) => {
  instance.interceptors.response.use(
    (res) => res,
    (err) => {
      console.error('[API Error]', err?.config?.baseURL, err?.message);
      return Promise.reject(err);
    }
  );
});

// ── Eureka parser helper ──────────────────────────────────────────────────────

function parseEurekaApps(raw: EurekaResponse): ServiceCard[] {
  const appsRaw = raw?.applications?.application;
  if (!appsRaw) return [];

  const apps = Array.isArray(appsRaw) ? appsRaw : [appsRaw];

  return apps.map((app) => {
    const instances = Array.isArray(app.instance) ? app.instance : [app.instance];
    const statuses = instances.map((i) => i.status);
    const allUp = statuses.every((s) => s === 'UP');
    const allDown = statuses.every((s) => s === 'DOWN');
    const status = allUp
      ? 'UP'
      : allDown
      ? 'DOWN'
      : statuses.some((s) => s === 'STARTING')
      ? 'STARTING'
      : 'MIXED';

    return {
      name: app.name,
      instances,
      status,
    } satisfies ServiceCard;
  });
}

// ── API functions ─────────────────────────────────────────────────────────────

export const api = {
  // Users
  getUsers: async (): Promise<User[]> => {
    const res = await gatewayApi.get<User[]>('/users');
    return res.data;
  },

  getUser: async (authId: string): Promise<User> => {
    const res = await gatewayApi.get<User>(`/users/${authId}`);
    return res.data;
  },

  // Services (Eureka)
  getServices: async (): Promise<ServiceCard[]> => {
    const res = await eurekaApi.get<EurekaResponse>('/apps');
    return parseEurekaApps(res.data);
  },

  // Queues (RabbitMQ)
  getQueues: async (): Promise<Queue[]> => {
    const res = await rabbitApi.get<Queue[]>('/queues');
    return res.data;
  },

  // Subscriptions
  getSubscriptions: async (): Promise<Subscription[]> => {
    const res = await gatewayApi.get<Subscription[]>('/billing/subscriptions');
    return res.data;
  },

  // Notifications
  getNotifications: async (): Promise<Notification[]> => {
    const res = await gatewayApi.get<Notification[]>('/notifications');
    return res.data;
  },

  // Dashboard aggregate
  getStats: async (): Promise<DashboardStats> => {
    const [users, services, queues, subscriptions] = await Promise.allSettled([
      api.getUsers(),
      api.getServices(),
      api.getQueues(),
      api.getSubscriptions(),
    ]);

    const userData = users.status === 'fulfilled' ? users.value : [];
    const servicesData = services.status === 'fulfilled' ? services.value : [];
    const queuesData = queues.status === 'fulfilled' ? queues.value : [];
    const subsData = subscriptions.status === 'fulfilled' ? subscriptions.value : [];

    return {
      totalUsers: userData.length,
      activeServices: servicesData.filter((s) => s.status === 'UP').length,
      totalServices: servicesData.length,
      queueMessages: queuesData.reduce((acc, q) => acc + (q.messages ?? 0), 0),
      activeSubscriptions: subsData.filter((s) => s.status === 'ACTIVE').length,
    };
  },
};

// Re-export types for convenience
export type { User, Queue, Subscription, Notification, ServiceCard, DashboardStats };
