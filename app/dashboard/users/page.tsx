'use client';

import { useEffect, useState, useMemo } from 'react';
import { Search, RefreshCw, UserRound } from 'lucide-react';
import { toast } from 'sonner';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';
import { api } from '@/lib/api';
import type { User } from '@/lib/types';

function formatDate(dateStr?: string): string {
  if (!dateStr) return '—';
  try {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(new Date(dateStr));
  } catch {
    return dateStr;
  }
}

function SkeletonRows() {
  return (
    <>
      {Array.from({ length: 8 }).map((_, i) => (
        <TableRow key={i} className="border-[#1f1f1f] hover:bg-transparent">
          <TableCell>
            <Skeleton className="h-4 w-40 bg-[#1a1a1a]" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-4 w-20 bg-[#1a1a1a]" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-4 w-20 bg-[#1a1a1a]" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-4 w-24 bg-[#1a1a1a]" />
          </TableCell>
        </TableRow>
      ))}
    </>
  );
}

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const loadUsers = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);

    try {
      const data = await api.getUsers();
      setUsers(data);
      if (isRefresh) toast.success(`Loaded ${data.length} users`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to fetch users';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const filtered = useMemo(() => {
    if (!search.trim()) return users;
    const q = search.toLowerCase();
    return users.filter(
      (u) =>
        u.email?.toLowerCase().includes(q) ||
        u.firstName?.toLowerCase().includes(q) ||
        u.lastName?.toLowerCase().includes(q)
    );
  }, [users, search]);

  return (
    <div className="flex flex-col gap-6">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-white flex items-center gap-2">
            <UserRound size={20} className="text-[#00d4ff]" />
            Users
          </h1>
          <p className="text-sm text-[#71717a] mt-0.5">
            {loading ? 'Loading...' : `${filtered.length} of ${users.length} users`}
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => loadUsers(true)}
          disabled={refreshing || loading}
          className="border-[#1f1f1f] bg-transparent text-[#71717a] hover:text-white hover:bg-[#1a1a1a] gap-2"
        >
          <RefreshCw size={13} className={refreshing ? 'animate-spin' : ''} />
          Refresh
        </Button>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search
          size={14}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-[#71717a]"
        />
        <Input
          placeholder="Search by name or email…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9 bg-[#111111] border-[#1f1f1f] text-white placeholder:text-[#3f3f46] focus-visible:ring-[#00d4ff]/30 focus-visible:border-[#00d4ff]/40"
        />
      </div>

      {/* Error state */}
      {error && !loading && (
        <div className="rounded-lg border border-[#ef4444]/20 bg-[#ef4444]/5 px-4 py-3 flex items-center justify-between">
          <span className="text-sm text-[#ef4444]">{error}</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => loadUsers()}
            className="text-[#ef4444] hover:text-white hover:bg-[#ef4444]/10 text-xs"
          >
            Retry
          </Button>
        </div>
      )}

      {/* Table */}
      <div className="rounded-xl border border-[#1f1f1f] bg-[#111111] overflow-hidden">
        <ScrollArea className="w-full">
          <Table>
            <TableHeader>
              <TableRow className="border-[#1f1f1f] hover:bg-transparent">
                <TableHead className="text-[10px] font-medium uppercase tracking-widest text-[#71717a] h-10">
                  Email
                </TableHead>
                <TableHead className="text-[10px] font-medium uppercase tracking-widest text-[#71717a] h-10">
                  First Name
                </TableHead>
                <TableHead className="text-[10px] font-medium uppercase tracking-widest text-[#71717a] h-10">
                  Last Name
                </TableHead>
                <TableHead className="text-[10px] font-medium uppercase tracking-widest text-[#71717a] h-10">
                  Registered
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <SkeletonRows />
              ) : filtered.length === 0 ? (
                <TableRow className="border-[#1f1f1f] hover:bg-transparent">
                  <TableCell colSpan={4} className="py-16 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <UserRound size={28} className="text-[#3f3f46]" />
                      <span className="text-sm text-[#71717a]">
                        {search ? 'No users match your search' : 'No users found'}
                      </span>
                      {search && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSearch('')}
                          className="text-[#00d4ff] hover:text-[#00d4ff]/80 text-xs"
                        >
                          Clear search
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((user) => (
                  <TableRow
                    key={user.id ?? user.authId}
                    className="border-[#1f1f1f] hover:bg-[#0a0a0a] transition-colors"
                  >
                    <TableCell className="py-3 text-sm font-mono text-[#71717a]">
                      {user.email}
                    </TableCell>
                    <TableCell className="py-3 text-sm text-white">
                      {user.firstName || '—'}
                    </TableCell>
                    <TableCell className="py-3 text-sm text-white">
                      {user.lastName || '—'}
                    </TableCell>
                    <TableCell className="py-3 text-xs text-[#71717a] font-mono">
                      {formatDate(user.createdAt ?? user.registrationDate)}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </ScrollArea>
      </div>

      {/* Footer count */}
      {!loading && filtered.length > 0 && (
        <p className="text-xs text-[#3f3f46] font-mono">
          Showing {filtered.length} result{filtered.length !== 1 ? 's' : ''}
          {search && ` for "${search}"`}
        </p>
      )}
    </div>
  );
}
