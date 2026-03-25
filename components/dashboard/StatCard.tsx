import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  accentColor?: string;
  loading?: boolean;
  trend?: { value: number; label: string };
}

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  accentColor = '#00d4ff',
  loading = false,
  trend,
}: StatCardProps) {
  if (loading) {
    return (
      <Card className="bg-[#111111] border-[#1f1f1f]">
        <CardHeader className="pb-2">
          <Skeleton className="h-4 w-24 bg-[#1f1f1f]" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-9 w-20 mb-2 bg-[#1f1f1f]" />
          <Skeleton className="h-3 w-32 bg-[#1f1f1f]" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-[#111111] border-[#1f1f1f] hover:border-[#2a2a2a] transition-colors group">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-xs font-medium uppercase tracking-widest text-[#71717a]">
          {title}
        </CardTitle>
        <div
          className="flex h-8 w-8 items-center justify-center rounded-lg"
          style={{
            backgroundColor: `${accentColor}15`,
            border: `1px solid ${accentColor}25`,
          }}
        >
          <Icon size={15} style={{ color: accentColor }} />
        </div>
      </CardHeader>
      <CardContent>
        <div
          className="text-3xl font-bold tracking-tight font-mono"
          style={{ color: accentColor === '#00d4ff' ? '#ffffff' : accentColor }}
        >
          {value}
        </div>
        {subtitle && (
          <p className="mt-1 text-xs text-[#71717a]">{subtitle}</p>
        )}
        {trend && (
          <div className="mt-2 flex items-center gap-1">
            <span
              className={`text-xs font-medium ${
                trend.value >= 0 ? 'text-[#22c55e]' : 'text-[#ef4444]'
              }`}
            >
              {trend.value >= 0 ? '↑' : '↓'} {Math.abs(trend.value)}%
            </span>
            <span className="text-xs text-[#3f3f46]">{trend.label}</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
