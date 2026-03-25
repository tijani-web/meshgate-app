import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import type { ServiceCard, ServiceStatus } from '@/lib/types';

function statusColor(status: ServiceStatus) {
  switch (status) {
    case 'UP':
      return { dot: '#22c55e', text: 'text-[#22c55e]' };
    case 'DOWN':
      return { dot: '#ef4444', text: 'text-[#ef4444]' };
    case 'STARTING':
      return { dot: '#f59e0b', text: 'text-[#f59e0b]' };
    case 'MIXED':
      return { dot: '#f59e0b', text: 'text-[#f59e0b]' };
    default:
      return { dot: '#71717a', text: 'text-[#71717a]' };
  }
}

interface ServiceHealthListProps {
  services: ServiceCard[];
  loading?: boolean;
}

export function ServiceHealthList({ services, loading = false }: ServiceHealthListProps) {
  if (loading) {
    return (
      <div className="flex flex-col gap-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center justify-between rounded-lg border border-[#1f1f1f] bg-[#111111] px-3 py-2.5">
            <Skeleton className="h-3.5 w-28 bg-[#1f1f1f]" />
            <Skeleton className="h-5 w-10 rounded-full bg-[#1f1f1f]" />
          </div>
        ))}
      </div>
    );
  }

  if (services.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center">
        <span className="text-sm text-[#71717a]">No services registered</span>
        <span className="text-xs text-[#3f3f46] mt-1">Check Eureka connectivity</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1.5">
      {services.slice(0, 8).map((svc) => {
        const { dot, text } = statusColor(svc.status);
        const instanceCount = svc.instances.length;
        return (
          <div
            key={svc.name}
            className="flex items-center justify-between rounded-lg border border-[#1f1f1f] bg-[#0a0a0a] px-3 py-2.5 hover:border-[#2a2a2a] transition-colors"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className="h-2 w-2 rounded-full shrink-0"
                style={{ backgroundColor: dot }}
              />
              <span className="text-sm font-mono text-white truncate lowercase">
                {svc.name}
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0 ml-2">
              <span className="text-[10px] text-[#71717a] font-mono">
                {instanceCount}i
              </span>
              <span className={`text-[10px] font-semibold uppercase tracking-wide ${text}`}>
                {svc.status}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
