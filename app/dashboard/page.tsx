'use client';

import { useEffect, useState } from 'react';
import { Users, Server, MessageSquare, CreditCard, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { StatCard } from '@/components/dashboard/StatCard';
import { ServiceHealthList } from '@/components/dashboard/ServiceHealthList';
import { ApiTrafficChart } from '@/components/charts/ApiTrafficChart';
import { api } from '@/lib/api';
import type { DashboardStats, ServiceCard } from '@/lib/types';

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [services, setServices] = useState<ServiceCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const [statsData, servicesData] = await Promise.allSettled([
        api.getStats(),
        api.getServices(),
      ]);

      if (statsData.status === 'fulfilled') setStats(statsData.value);
      else {
        // Use mock stats if API unreachable
        setStats({
          totalUsers: 0,
          activeServices: 0,
          totalServices: 0,
          queueMessages: 0,
          activeSubscriptions: 0,
        });
        if (!isRefresh) toast.error('Could not reach API Gateway — showing cached data');
      }

      if (servicesData.status === 'fulfilled') setServices(servicesData.value);
    } catch {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div className="flex flex-col gap-6">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-white">Overview</h1>
          <p className="text-sm text-[#71717a] mt-0.5">
            Real-time snapshot of your microservices infrastructure
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => loadData(true)}
          disabled={refreshing}
          className="border-[#1f1f1f] bg-transparent text-[#71717a] hover:text-white hover:bg-[#1a1a1a] hover:border-[#2a2a2a] gap-2"
        >
          <RefreshCw size={13} className={refreshing ? 'animate-spin' : ''} />
          Refresh
        </Button>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Users"
          value={loading ? '—' : (stats?.totalUsers ?? 0)}
          subtitle="Registered accounts"
          icon={Users}
          accentColor="#00d4ff"
          loading={loading}
        />
        <StatCard
          title="Active Services"
          value={
            loading
              ? '—'
              : `${stats?.activeServices ?? 0} / ${stats?.totalServices ?? 0}`
          }
          subtitle="Eureka-registered services"
          icon={Server}
          accentColor="#22c55e"
          loading={loading}
        />
        <StatCard
          title="Queue Messages"
          value={loading ? '—' : (stats?.queueMessages ?? 0)}
          subtitle="Messages across all queues"
          icon={MessageSquare}
          accentColor="#7c3aed"
          loading={loading}
        />
        <StatCard
          title="Active Subscriptions"
          value={loading ? '—' : (stats?.activeSubscriptions ?? 0)}
          subtitle="Paying customers"
          icon={CreditCard}
          accentColor="#f59e0b"
          loading={loading}
        />
      </div>

      {/* Chart + Service health */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* API Traffic Chart */}
        <Card className="xl:col-span-2 bg-[#111111] border-[#1f1f1f]">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-[#71717a] uppercase tracking-widest">
                API Traffic — Last 24h
              </CardTitle>
              <div className="flex items-center gap-3 text-[11px] text-[#3f3f46] font-mono">
                <span className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-[#00d4ff]" />
                  Requests
                </span>
                <span className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-[#ef4444]" />
                  Errors
                </span>
              </div>
            </div>
          </CardHeader>
          <CardContent className="h-[260px]">
            {loading ? (
              <Skeleton className="w-full h-full bg-[#1a1a1a] rounded-lg" />
            ) : (
              <ApiTrafficChart />
            )}
          </CardContent>
        </Card>

        {/* Service health */}
        <Card className="bg-[#111111] border-[#1f1f1f]">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-[#71717a] uppercase tracking-widest">
                Service Health
              </CardTitle>
              {!loading && (
                <span className="text-[10px] font-mono text-[#3f3f46]">
                  {services.length} registered
                </span>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <ServiceHealthList services={services} loading={loading} />
          </CardContent>
        </Card>
      </div>

      {/* System info row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'API Gateway', endpoint: 'localhost:8080', status: 'Proxied' },
          { label: 'Eureka Registry', endpoint: 'localhost:8761', status: 'Discovery' },
          { label: 'RabbitMQ Broker', endpoint: 'localhost:15672', status: 'Messaging' },
        ].map(({ label, endpoint, status }) => (
          <div
            key={label}
            className="flex items-center justify-between rounded-lg border border-[#1f1f1f] bg-[#0a0a0a] px-4 py-3"
          >
            <div>
              <div className="text-xs font-medium text-white">{label}</div>
              <div className="text-[10px] text-[#71717a] font-mono mt-0.5">{endpoint}</div>
            </div>
            <span className="text-[10px] uppercase tracking-widest text-[#3f3f46] font-medium">
              {status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
