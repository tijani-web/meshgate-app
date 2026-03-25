'use client';

import { useEffect, useState, useCallback } from 'react';
import { Server, RefreshCw, Wifi, WifiOff } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { api } from '@/lib/api';
import type { ServiceCard, ServiceStatus } from '@/lib/types';

const REFRESH_INTERVAL = 30; // seconds

function statusConfig(status: ServiceStatus) {
  switch (status) {
    case 'UP':
      return {
        dot: 'bg-[#22c55e]',
        badge: 'bg-[#22c55e]/10 text-[#22c55e] border-[#22c55e]/20',
        label: 'UP',
        pulse: true,
      };
    case 'DOWN':
      return {
        dot: 'bg-[#ef4444]',
        badge: 'bg-[#ef4444]/10 text-[#ef4444] border-[#ef4444]/20',
        label: 'DOWN',
        pulse: false,
      };
    case 'STARTING':
      return {
        dot: 'bg-[#f59e0b]',
        badge: 'bg-[#f59e0b]/10 text-[#f59e0b] border-[#f59e0b]/20',
        label: 'STARTING',
        pulse: true,
      };
    case 'MIXED':
      return {
        dot: 'bg-[#f59e0b]',
        badge: 'bg-[#f59e0b]/10 text-[#f59e0b] border-[#f59e0b]/20',
        label: 'MIXED',
        pulse: false,
      };
    default:
      return {
        dot: 'bg-[#71717a]',
        badge: 'bg-[#71717a]/10 text-[#71717a] border-[#71717a]/20',
        label: 'UNKNOWN',
        pulse: false,
      };
  }
}

function ServiceCardSkeleton() {
  return (
    <div className="rounded-xl border border-[#1f1f1f] bg-[#111111] p-5">
      <div className="flex items-start justify-between mb-4">
        <Skeleton className="h-5 w-32 bg-[#1a1a1a]" />
        <Skeleton className="h-5 w-14 rounded-full bg-[#1a1a1a]" />
      </div>
      <div className="space-y-2">
        <Skeleton className="h-3.5 w-24 bg-[#1a1a1a]" />
        <Skeleton className="h-3.5 w-40 bg-[#1a1a1a]" />
        <Skeleton className="h-3.5 w-16 bg-[#1a1a1a]" />
      </div>
    </div>
  );
}

export default function ServicesPage() {
  const [services, setServices] = useState<ServiceCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [countdown, setCountdown] = useState(REFRESH_INTERVAL);

  const loadServices = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);

    try {
      const data = await api.getServices();
      setServices(data);
      setCountdown(REFRESH_INTERVAL);
      if (isRefresh) toast.success(`Refreshed — ${data.length} services found`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to reach Eureka';
      setError(msg);
      if (!isRefresh) toast.error(`Eureka unreachable: ${msg}`);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Auto-refresh every 30 seconds
  useEffect(() => {
    loadServices();

    const interval = setInterval(() => {
      loadServices(true);
    }, REFRESH_INTERVAL * 1000);

    return () => clearInterval(interval);
  }, [loadServices]);

  // Countdown ticker
  useEffect(() => {
    const tick = setInterval(() => {
      setCountdown((c) => (c <= 1 ? REFRESH_INTERVAL : c - 1));
    }, 1000);
    return () => clearInterval(tick);
  }, []);

  const upCount = services.filter((s) => s.status === 'UP').length;

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-white flex items-center gap-2">
            <Server size={20} className="text-[#22c55e]" />
            Services
          </h1>
          <p className="text-sm text-[#71717a] mt-0.5">
            {loading
              ? 'Querying Eureka registry…'
              : `${upCount} of ${services.length} services UP`}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[11px] text-[#3f3f46] font-mono hidden sm:block">
            Auto-refresh in {countdown}s
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => loadServices(true)}
            disabled={refreshing || loading}
            className="border-[#1f1f1f] bg-transparent text-[#71717a] hover:text-white hover:bg-[#1a1a1a] gap-2"
          >
            <RefreshCw size={13} className={refreshing ? 'animate-spin' : ''} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Error */}
      {error && !loading && (
        <div className="rounded-lg border border-[#ef4444]/20 bg-[#ef4444]/5 px-4 py-4 flex items-start gap-3">
          <WifiOff size={16} className="text-[#ef4444] mt-0.5 shrink-0" />
          <div>
            <p className="text-sm text-[#ef4444] font-medium">Eureka Unreachable</p>
            <p className="text-xs text-[#71717a] mt-0.5">{error}</p>
            <p className="text-xs text-[#3f3f46] mt-1">
              Ensure Eureka is running at{' '}
              <span className="font-mono">{process.env.NEXT_PUBLIC_EUREKA_URL || 'http://localhost:8761'}</span>
            </p>
          </div>
        </div>
      )}

      {/* Services grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {loading ? (
          Array.from({ length: 6 }).map((_, i) => <ServiceCardSkeleton key={i} />)
        ) : services.length === 0 ? (
          <div className="col-span-full flex flex-col items-center justify-center py-20 gap-3">
            <Wifi size={36} className="text-[#3f3f46]" />
            <p className="text-sm text-[#71717a]">No services registered in Eureka</p>
          </div>
        ) : (
          services.map((svc) => {
            const cfg = statusConfig(svc.status);
            const portList = svc.instances
              .map((i) => i.port?.$ ?? '?')
              .filter((v, idx, arr) => arr.indexOf(v) === idx)
              .slice(0, 3)
              .join(', ');

            return (
              <div
                key={svc.name}
                className="rounded-xl border border-[#1f1f1f] bg-[#111111] p-5 hover:border-[#2a2a2a] transition-colors group"
              >
                {/* Name + status */}
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`h-2 w-2 rounded-full shrink-0 ${cfg.dot} ${cfg.pulse ? 'animate-pulse' : ''}`}
                    />
                    <h3 className="font-mono text-sm font-semibold text-white truncate lowercase">
                      {svc.name}
                    </h3>
                  </div>
                  <span
                    className={`text-[10px] font-semibold uppercase tracking-widest px-2 py-0.5 rounded-full border shrink-0 ${cfg.badge}`}
                  >
                    {cfg.label}
                  </span>
                </div>

                {/* Instance details */}
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[#71717a]">Instances</span>
                    <span className="font-mono text-white">
                      {svc.instances.length}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#71717a]">Port(s)</span>
                    <span className="font-mono text-white">{portList || '—'}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#71717a]">Host</span>
                    <span className="font-mono text-[#71717a] truncate max-w-[140px]">
                      {svc.instances[0]?.hostName || '—'}
                    </span>
                  </div>

                  {/* Instance status breakdown (if mixed) */}
                  {svc.instances.length > 1 && (
                    <div className="pt-2 border-t border-[#1f1f1f] flex flex-wrap gap-1 mt-2">
                      {svc.instances.map((inst, idx) => {
                        const c = statusConfig(inst.status);
                        return (
                          <span
                            key={idx}
                            className={`text-[9px] px-1.5 py-0.5 rounded border font-mono ${c.badge}`}
                          >
                            i{idx + 1} {inst.status}
                          </span>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
