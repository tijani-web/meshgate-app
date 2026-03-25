'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Image from 'next/image';
import {
  LayoutDashboard,
  Users,
  Server,
  MessageSquare,
  ExternalLink,
  Activity,
} from 'lucide-react';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
} from '@/components/ui/sidebar';

const NAV_ITEMS = [
  {
    label: 'Overview',
    href: '/dashboard',
    icon: LayoutDashboard,
    exact: true,
  },
  {
    label: 'Users',
    href: '/dashboard/users',
    icon: Users,
    exact: false,
  },
  {
    label: 'Services',
    href: '/dashboard/services',
    icon: Server,
    exact: false,
  },
  {
    label: 'Queues',
    href: '/dashboard/queues',
    icon: MessageSquare,
    exact: false,
  },
];

const EXTERNAL_LINKS = [
  { label: 'Eureka Registry', href: 'http://localhost:8761', icon: Activity },
  { label: 'RabbitMQ Console', href: 'http://localhost:15672', icon: ExternalLink },
];

export function DashboardSidebar() {
  const pathname = usePathname();

  const isActive = (href: string, exact: boolean) =>
    exact ? pathname === href : pathname?.startsWith(href);

  return (
    <Sidebar collapsible="icon" className="border-r border-[#1f1f1f] bg-[#0a0a0a]">
      {/* Header */}
      <SidebarHeader className="border-b border-[#1f1f1f] px-4 py-4">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#00d4ff]/10 border border-[#00d4ff]/20 shrink-0">
            <Image
              src="/meshgate-logo.svg"
              alt="MeshGate"
              width={20}
              height={20}
              className="opacity-90"
            />
          </div>
          <div className="flex flex-col min-w-0 group-data-[collapsible=icon]:hidden">
            <span className="text-sm font-semibold text-white leading-none">MeshGate</span>
            <span className="text-[10px] text-[#71717a] leading-none mt-0.5 tracking-widest uppercase">
              Dashboard
            </span>
          </div>
        </Link>
      </SidebarHeader>

      {/* Main nav */}
      <SidebarContent className='overflow-hidden'>
        <SidebarGroup>
          <SidebarGroupLabel className="text-[10px] tracking-widest uppercase text-[#3f3f46] px-2 mb-1">
            Navigation
          </SidebarGroupLabel>
          <SidebarMenu>
            {NAV_ITEMS.map(({ label, href, icon: Icon, exact }) => {
              const active = isActive(href, exact);
              return (
                <SidebarMenuItem key={href}>
                  <SidebarMenuButton
                    asChild
                    isActive={active}
                    className={`rounded-lg transition-colors ${
                      active
                        ? 'bg-[#00d4ff]/10 text-[#00d4ff] border border-[#00d4ff]/20'
                        : 'text-[#71717a] hover:text-white hover:bg-[#1a1a1a]'
                    }`}
                    tooltip={label}
                  >
                    <Link href={href} className="flex items-center gap-3">
                      <Icon
                        size={16}
                        style={{ color: active ? '#00d4ff' : undefined }}
                      />
                      <span className="text-sm font-medium">{label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        </SidebarGroup>

        <SidebarSeparator className="my-3 bg-[#1f1f1f]" />

        {/* External links */}
        <SidebarGroup>
          <SidebarGroupLabel className="text-[10px] tracking-widest uppercase text-[#3f3f46] px-2 mb-1">
            External
          </SidebarGroupLabel>
          <SidebarMenu>
            {EXTERNAL_LINKS.map(({ label, href, icon: Icon }) => (
              <SidebarMenuItem key={href}>
                <SidebarMenuButton
                  asChild
                  className="text-[#71717a] hover:text-white hover:bg-[#1a1a1a] rounded-lg"
                  tooltip={label}
                >
                  <a href={href} target="_blank" rel="noopener noreferrer">
                    <Icon size={16} />
                    <span className="text-sm">{label}</span>
                  </a>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      {/* Footer */}
      <SidebarFooter className="border-t border-[#1f1f1f] px-4 py-3">
        <div className="group-data-[collapsible=icon]:hidden flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[#22c55e] animate-pulse" />
          <span className="text-[11px] text-[#71717a]">All systems operational</span>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
