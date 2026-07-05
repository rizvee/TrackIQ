import { redirect } from 'next/navigation';
import { getSupabaseServerClient } from '@/lib/supabase/server';
import { getUserWorkspace } from '@/lib/actions/workspace';
import SignOutButton from '@/components/dashboard/SignOutButton';
import { Separator } from '@/components/ui/separator';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default async function DashboardLayout({ children }: DashboardLayoutProps) {
  const supabase = await getSupabaseServerClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect('/login');
  }

  const workspace = await getUserWorkspace(user.id);
  
  if (!workspace) {
    redirect('/onboarding');
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col lg:flex-row">
      {/* Sidebar - fixed on desktop */}
      <aside className="w-full lg:w-64 border-b lg:border-b-0 lg:border-r border-slate-200/50 dark:border-slate-800/50 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md lg:fixed lg:top-0 lg:bottom-0 lg:left-0 flex flex-col justify-between p-6 z-20">
        <div className="flex flex-col gap-6">
          {/* Brand Wordmark */}
          <div className="flex items-center gap-2">
            <div className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-violet-600 to-indigo-600 dark:from-violet-400 dark:to-indigo-400 bg-clip-text text-transparent select-none">
              TrackIQ
            </div>
            <span className="text-[10px] uppercase font-bold tracking-widest px-1.5 py-0.5 rounded bg-violet-100 dark:bg-violet-950 text-violet-600 dark:text-violet-400">
              Beta
            </span>
          </div>

          {/* Navigation Placeholder */}
          <nav className="flex flex-col gap-1.5 mt-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2 px-3">
              Workspace: {workspace.name}
            </div>
            {/* Nav links can be added in future stages */}
            <div className="px-3 py-2 text-sm font-medium rounded-lg bg-slate-100/80 dark:bg-slate-800/80 text-violet-600 dark:text-violet-400 cursor-default">
              Overview
            </div>
            <div className="px-3 py-2 text-sm font-medium rounded-lg text-slate-400 dark:text-slate-500 cursor-not-allowed">
              Integrations (Locked)
            </div>
            <div className="px-3 py-2 text-sm font-medium rounded-lg text-slate-400 dark:text-slate-500 cursor-not-allowed">
              Settings (Locked)
            </div>
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="flex flex-col gap-4 mt-6 lg:mt-0">
          <Separator className="bg-slate-200/50 dark:bg-slate-800/50" />
          <div className="flex flex-col gap-3">
            {/* User Profile Summary */}
            <div className="flex flex-col px-3">
              <span className="text-xs font-semibold text-slate-400 dark:text-slate-500">
                Logged in as
              </span>
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300 truncate" title={user.email}>
                {user.email}
              </span>
            </div>
            
            {/* Sign Out Button */}
            <SignOutButton />
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 lg:pl-64 min-h-screen">
        <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
