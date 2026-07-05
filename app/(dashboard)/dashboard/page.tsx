import { redirect } from 'next/navigation';
import { getSupabaseServerClient } from '@/lib/supabase/server';
import { getUserWorkspace } from '@/lib/actions/workspace';
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { BarChart3, Activity, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import MetaMetricsCard from '@/components/dashboard/MetaMetricsCard';

interface DashboardPageProps {
  searchParams: Promise<{
    connected?: string;
    error?: string;
  }>;
}

export default async function DashboardPage({ searchParams }: DashboardPageProps) {
  const params = await searchParams;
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
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Conditional Connection Alerts */}
      {params.connected === 'meta' && (
        <Alert className="border-emerald-500/20 bg-emerald-500/5 text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="size-4 text-emerald-500" />
          <AlertTitle className="font-semibold">Success</AlertTitle>
          <AlertDescription className="text-sm">
            Meta Ads connected successfully!
          </AlertDescription>
        </Alert>
      )}

      {params.error === 'meta_auth_failed' && (
        <Alert variant="destructive">
          <AlertCircle className="size-4" />
          <AlertTitle className="font-semibold">Connection Failed</AlertTitle>
          <AlertDescription className="text-sm">
            Meta connection failed. Please try again.
          </AlertDescription>
        </Alert>
      )}

      {/* Welcome Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Welcome, {workspace.name}</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1.5">
          Connect your tools to get started with unified ad attribution.
        </p>
      </div>

      {/* Grid of integration cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Card 1: Meta Ads Dashboard / Connect Card */}
        <MetaMetricsCard workspaceId={workspace.id} />

        {/* Card 2: Google Analytics 4 */}
        <Card className="flex flex-col border border-slate-200/50 dark:border-slate-800/50 shadow-sm bg-white/70 dark:bg-slate-900/70 backdrop-blur-md h-full justify-between">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between gap-4">
              <div className="p-2.5 rounded-lg bg-orange-50 dark:bg-orange-950/50 text-orange-600 dark:text-orange-400">
                <BarChart3 size={24} />
              </div>
              <Badge variant="destructive" className="bg-red-500/10 text-red-500 border-red-500/20 hover:bg-red-500/10">Not connected</Badge>
            </div>
            <CardTitle className="mt-4 text-xl">Google Analytics 4</CardTitle>
            <CardDescription className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              Track website sessions, traffic channels, and custom conversion events.
            </CardDescription>
          </CardHeader>
          <CardFooter className="pt-0">
            <Button disabled className="w-full cursor-not-allowed">
              Connect Property
            </Button>
          </CardFooter>
        </Card>

        {/* Card 3: Conversions API */}
        <Card className="flex flex-col border border-slate-200/50 dark:border-slate-800/50 shadow-sm bg-white/70 dark:bg-slate-900/70 backdrop-blur-md h-full justify-between">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between gap-4">
              <div className="p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400">
                <Activity size={24} />
              </div>
              <Badge variant="secondary" className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-none">
                Not configured
              </Badge>
            </div>
            <CardTitle className="mt-4 text-xl">Conversions API (CAPI)</CardTitle>
            <CardDescription className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              Server-side event tracking to bypass ad-blockers and improve attribution quality.
            </CardDescription>
          </CardHeader>
          <CardFooter className="pt-0">
            <Button disabled className="w-full cursor-not-allowed">
              Set Up Bridge
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
