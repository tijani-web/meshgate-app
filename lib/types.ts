// MeshGate — shared TypeScript interfaces

export interface User {
  id: string;
  authId?: string;
  email: string;
  firstName: string;
  lastName: string;
  createdAt?: string;
  registrationDate?: string;
}

export interface EurekaInstance {
  instanceId: string;
  hostName: string;
  app: string;
  ipAddr: string;
  status: 'UP' | 'DOWN' | 'STARTING' | 'OUT_OF_SERVICE' | 'UNKNOWN';
  port: { $: number; '@enabled': string };
  securePort?: { $: number; '@enabled': string };
  healthCheckUrl?: string;
  homePageUrl?: string;
}

export interface EurekaApp {
  name: string;
  instance: EurekaInstance | EurekaInstance[];
}

export interface EurekaResponse {
  applications: {
    application: EurekaApp | EurekaApp[];
  };
}

export interface ServiceCard {
  name: string;
  instances: EurekaInstance[];
  status: ServiceStatus;
}

export interface Queue {
  name: string;
  vhost: string;
  messages: number;
  messages_ready: number;
  messages_unacknowledged: number;
  consumers: number;
  message_stats?: {
    publish_details?: { rate: number };
    deliver_details?: { rate: number };
  };
}

export interface Subscription {
  userId: string;
  tier: 'FREE' | 'PRO' | 'ENTERPRISE';
  status: 'ACTIVE' | 'PAST_DUE' | 'CANCELED';
  startDate: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: string;
  message: string;
  status: 'SENT' | 'FAILED';
  createdAt: string;
}

export interface TrafficDataPoint {
  time: string;
  requests: number;
  errors: number;
  latency: number;
}

export interface DashboardStats {
  totalUsers: number;
  activeServices: number;
  totalServices: number;
  queueMessages: number;
  activeSubscriptions: number;
}

export type ServiceStatus = 'UP' | 'DOWN' | 'STARTING' | 'OUT_OF_SERVICE' | 'MIXED' | 'UNKNOWN';
