import { redirect } from 'next/navigation';
import { getSupabaseServerClient } from '@/lib/supabase/server';
import { getUserWorkspace } from '@/lib/actions/workspace';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { BarChart3, Activity } from 'lucide-react';

interface FacebookIconProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
}

const FacebookIcon = ({ size = 24, className, ...props }: FacebookIconProps) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    width={size}
    height={size}
    {...props}
  >
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);

export default async function DashboardPage() {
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
      {/* Welcome Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Welcome, {workspace.name}</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1.5">
          Connect your tools to get started with unified ad attribution.
        </p>
      </div>

      {/* Grid of integration cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Card 1: Meta Ads */}
        <Card className="flex flex-col border border-slate-200/50 dark:border-slate-800/50 shadow-md bg-white/70 dark:bg-slate-900/70 backdrop-blur-md">
          <CardHeader className="flex-1">
            <div className="flex items-center justify-between gap-4">
              <div className="p-2.5 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400">
                <FacebookIcon size={24} />
              </div>
              <Badge variant="destructive">Not connected</Badge>
            </div>
            <CardTitle className="mt-4 text-xl">Meta Ads</CardTitle>
            <CardDescription className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              See your campaigns, spend, and conversion performance inside a unified interface.
            </CardDescription>
          </CardHeader>
          <CardContent />
          <CardFooter className="pt-0">
            <Button disabled className="w-full cursor-not-allowed">
              Connect Account
            </Button>
          </CardFooter>
        </Card>

        {/* Card 2: Google Analytics 4 */}
        <Card className="flex flex-col border border-slate-200/50 dark:border-slate-800/50 shadow-md bg-white/70 dark:bg-slate-900/70 backdrop-blur-md">
          <CardHeader className="flex-1">
            <div className="flex items-center justify-between gap-4">
              <div className="p-2.5 rounded-lg bg-orange-50 dark:bg-orange-950/50 text-orange-600 dark:text-orange-400">
                <BarChart3 size={24} />
              </div>
              <Badge variant="destructive">Not connected</Badge>
            </div>
            <CardTitle className="mt-4 text-xl">Google Analytics 4</CardTitle>
            <CardDescription className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              Track website sessions, traffic channels, and custom conversion events.
            </CardDescription>
          </CardHeader>
          <CardContent />
          <CardFooter className="pt-0">
            <Button disabled className="w-full cursor-not-allowed">
              Connect Property
            </Button>
          </CardFooter>
        </Card>

        {/* Card 3: Conversions API */}
        <Card className="flex flex-col border border-slate-200/50 dark:border-slate-800/50 shadow-md bg-white/70 dark:bg-slate-900/70 backdrop-blur-md">
          <CardHeader className="flex-1">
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
          <CardContent />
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
