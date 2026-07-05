import { redirect } from 'next/navigation';
import { getSupabaseServerClient } from '@/lib/supabase/server';
import { getUserWorkspace } from '@/lib/actions/workspace';
import WorkspaceForm from '@/components/auth/WorkspaceForm';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default async function OnboardingPage() {
  const supabase = await getSupabaseServerClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect('/login');
  }

  // If user already has a workspace, skip onboarding and go straight to the dashboard
  const workspace = await getUserWorkspace(user.id);
  if (workspace) {
    redirect('/dashboard');
  }

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-slate-50 dark:bg-slate-950 px-4 py-12 sm:px-6 lg:px-8">
      {/* Decorative Background Gradients */}
      <div className="absolute top-0 -left-4 w-96 h-96 bg-purple-300 dark:bg-purple-900 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob" />
      <div className="absolute bottom-0 -right-4 w-96 h-96 bg-blue-300 dark:bg-blue-900 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000" />

      <div className="relative w-full max-w-md z-10">
        <div className="flex flex-col items-center mb-8">
          <div className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-violet-600 to-indigo-600 dark:from-violet-400 dark:to-indigo-400 bg-clip-text text-transparent">
            TrackIQ
          </div>
          <p className="mt-2 text-center text-sm text-gray-500 dark:text-gray-400 font-medium">
            Welcome! Let&apos;s get you set up.
          </p>
        </div>

        <Card className="border border-slate-200/50 dark:border-slate-800/50 shadow-xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-2xl">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl font-bold tracking-tight text-center">Create Your Workspace</CardTitle>
            <CardDescription className="text-center">
              A workspace holds your ad accounts, integrations, and team
            </CardDescription>
          </CardHeader>
          <CardContent>
            <WorkspaceForm />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
