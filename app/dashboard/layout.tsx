import { SidebarProvider, SidebarTrigger, SidebarInset } from '@/components/ui/sidebar';
import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar';
import { Separator } from '@/components/ui/separator';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider defaultOpen={true}>
      <DashboardSidebar />
      <SidebarInset className="bg-[#000000] min-h-screen">
        {/* Top bar */}
        <header className="flex h-12 items-center gap-3 border-b border-[#1f1f1f] px-4 sticky top-0 z-10 bg-[#000000]/90 backdrop-blur-sm">
          <SidebarTrigger className="text-[#71717a] hover:text-white hover:bg-[#1a1a1a] rounded-md p-1.5 -ml-1 transition-colors" />
          <Separator orientation="vertical" className="h-4 bg-[#1f1f1f]" />
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#22c55e] animate-pulse" />
            <span className="text-[11px] text-[#71717a] tracking-widest uppercase font-mono">
              MeshGate
            </span>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-6">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
