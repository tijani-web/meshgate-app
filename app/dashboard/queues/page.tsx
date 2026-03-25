'use client';

import { useEffect, useState, useCallback } from 'react';
import { MessageSquare, RefreshCw, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';
import { api } from '@/lib/api';
import type { Queue } from '@/lib/types';

function depthColor(ratio: number): string {
  if (ratio >= 0.8) return '#ef4444';
  if (ratio >= 0.5) return '#f59e0b';
  return '#22c55e';
}

function formatNum(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
  return n.toString();
}

function QueueSkeleton() {
  return (
    <div className="rounded-xl border border-[#1f1f1f] bg-[#111111] p-5 space-y-4">
      <div className="flex items-center justify-between">
        <Skeleton className="h-4 w-36 bg-[#1a1a1a]" />
        <Skeleton className="h-3 w-16 bg-[#1a1a1a]" />
      </div>
      <div className="grid grid-cols-4 gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="space-y-1.5">
            <Skeleton className="h-3 w-12 bg-[#1a1a1a]" />
            <Skeleton className="h-6 w-10 bg-[#1a1a1a]" />
          </div>
        ))}
      </div>
      <Skeleton className="h-1.5 w-full rounded-full bg-[#1a1a1a]" />
    </div>
  );
}

export default function QueuesPage() {
  const [queues, setQueues] = useState<Queue[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadQueues = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);

    try {
      const data = await api.getQueues();
      setQueues(data);
      if (isRefresh) toast.success(`Loaded ${data.length} queues`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to reach RabbitMQ';
      setError(msg);
      if (!isRefresh) toast.error(`RabbitMQ unreachable: ${msg}`);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadQueues();
  }, [loadQueues]);

  const totalMessages = queues.reduce((a, q) => a + (q.messages ?? 0), 0);
  const maxMessages = Math.max(...queues.map((q) => q.messages ?? 0), 1);

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-white flex items-center gap-2">
            <MessageSquare size={20} className="text-[#7c3aed]" />
            Queues
          </h1>
          <p className="text-sm text-[#71717a] mt-0.5">
            {loading
              ? 'Connecting to RabbitMQ…'
              : `${queues.length} queues · ${formatNum(totalMessages)} total messages`}
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => loadQueues(true)}
          disabled={refreshing || loading}
          className="border-[#1f1f1f] bg-transparent text-[#71717a] hover:text-white hover:bg-[#1a1a1a] gap-2"
        >
          <RefreshCw size={13} className={refreshing ? 'animate-spin' : ''} />
          Refresh
        </Button>
      </div>

      {/* Error */}
      {error && !loading && (
        <div className="rounded-lg border border-[#ef4444]/20 bg-[#ef4444]/5 px-4 py-4 flex items-start gap-3">
          <AlertCircle size={16} className="text-[#ef4444] mt-0.5 shrink-0" />
          <div>
            <p className="text-sm text-[#ef4444] font-medium">RabbitMQ Unreachable</p>
            <p className="text-xs text-[#71717a] mt-0.5">{error}</p>
            <p className="text-xs text-[#3f3f46] mt-1">
              Ensure RabbitMQ management plugin is enabled at{' '}
              <span className="font-mono">
                {process.env.NEXT_PUBLIC_RABBITMQ_URL || 'http://localhost:15672'}
              </span>
            </p>
          </div>
        </div>
      )}

      {/* Summary row */}
      {!loading && queues.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'Total Queues', value: queues.length },
            { label: 'Total Messages', value: formatNum(totalMessages) },
            {
              label: 'Ready',
              value: formatNum(queues.reduce((a, q) => a + (q.messages_ready ?? 0), 0)),
            },
            {
              label: 'Unacked',
              value: formatNum(
                queues.reduce((a, q) => a + (q.messages_unacknowledged ?? 0), 0)
              ),
            },
          ].map(({ label, value }) => (
            <div
              key={label}
              className="rounded-lg border border-[#1f1f1f] bg-[#0a0a0a] px-4 py-3"
            >
              <div className="text-xs text-[#71717a] uppercase tracking-widest">{label}</div>
              <div className="text-xl font-bold font-mono text-white mt-1">{value}</div>
            </div>
          ))}
        </div>
      )}

      {/* Queue cards */}
      <div className="flex flex-col gap-3">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => <QueueSkeleton key={i} />)
        ) : queues.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <MessageSquare size={36} className="text-[#3f3f46]" />
            <p className="text-sm text-[#71717a]">No queues found in RabbitMQ</p>
            <p className="text-xs text-[#3f3f46]">
              Queues will appear here once they are declared
            </p>
          </div>
        ) : (
          queues.map((queue) => {
            const total = queue.messages ?? 0;
            const ready = queue.messages_ready ?? 0;
            const unacked = queue.messages_unacknowledged ?? 0;
            const ratio = maxMessages > 0 ? total / maxMessages : 0;
            const progressPct = Math.round(ratio * 100);
            const color = depthColor(ratio);
            const consumers = queue.consumers ?? 0;

            return (
              <div
                key={`${queue.vhost}/${queue.name}`}
                className="rounded-xl border border-[#1f1f1f] bg-[#111111] p-5 hover:border-[#2a2a2a] transition-colors"
              >
                {/* Name + vhost */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="h-2 w-2 rounded-full shrink-0"
                      style={{ backgroundColor: color }}
                    />
                    <h3 className="font-mono text-sm font-semibold text-white truncate">
                      {queue.name}
                    </h3>
                  </div>
                  <span className="text-[10px] text-[#3f3f46] font-mono shrink-0 ml-3">
                    vhost: {queue.vhost || '/'}
                  </span>
                </div>

                {/* Metrics grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
                  <div>
                    <div className="text-[10px] uppercase tracking-widest text-[#71717a] mb-1">
                      Total
                    </div>
                    <div
                      className="text-lg font-bold font-mono"
                      style={{ color }}
                    >
                      {formatNum(total)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-widest text-[#71717a] mb-1">
                      Ready
                    </div>
                    <div className="text-lg font-bold font-mono text-white">
                      {formatNum(ready)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-widest text-[#71717a] mb-1">
                      Unacked
                    </div>
                    <div className="text-lg font-bold font-mono text-[#f59e0b]">
                      {formatNum(unacked)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-widest text-[#71717a] mb-1">
                      Consumers
                    </div>
                    <div
                      className={`text-lg font-bold font-mono ${
                        consumers === 0 ? 'text-[#ef4444]' : 'text-[#22c55e]'
                      }`}
                    >
                      {consumers}
                    </div>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] text-[#3f3f46] font-mono">
                    <span>Queue depth</span>
                    <span>{progressPct}%</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[#1a1a1a] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${progressPct}%`,
                        backgroundColor: color,
                      }}
                    />
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
