'use server';

import { redirect } from 'next/navigation';
import { getSupabaseServerClient } from '@/lib/supabase/server';
import type { WorkspaceInput } from '@/lib/validations/auth';

export async function createWorkspace(data: WorkspaceInput) {
  try {
    const supabase = await getSupabaseServerClient();
    const { data: { user }, error: userError } = await supabase.auth.getUser();

    if (userError || !user) {
      return { error: 'Not authenticated' };
    }

    // 1. Insert Workspace
    const { data: workspace, error: wsError } = await supabase
      .from('workspaces')
      .insert({
        name: data.name,
        slug: data.slug,
        owner_id: user.id,
      })
      .select('id')
      .single();

    if (wsError || !workspace) {
      return { error: wsError?.message || 'Failed to create workspace.' };
    }

    // 2. Insert Workspace Member (role 'owner' matches TS types/index.ts)
    const { error: memberError } = await supabase
      .from('workspace_members')
      .insert({
        workspace_id: workspace.id,
        user_id: user.id,
        role: 'owner',
      });

    if (memberError) {
      return { error: memberError.message };
    }

    // 3. Insert Subscription
    const { error: subError } = await supabase
      .from('subscriptions')
      .insert({
        workspace_id: workspace.id,
        plan: 'FREE',
        status: 'ACTIVE',
      });

    if (subError) {
      return { error: subError.message };
    }

  } catch (err: any) {
    // Catch Next.js redirect exception so it correctly bubbles up
    if (err.message === 'NEXT_REDIRECT') {
      throw err;
    }
    return { error: err.message || 'An unexpected error occurred.' };
  }

  // Redirect to dashboard on success
  redirect('/dashboard');
}

export async function getUserWorkspace(userId: string) {
  try {
    const supabase = await getSupabaseServerClient();
    
    const { data, error } = await supabase
      .from('workspace_members')
      .select('workspace_id, workspaces (id, name, slug, owner_id, created_at, updated_at)')
      .eq('user_id', userId)
      .limit(1)
      .maybeSingle();

    if (error || !data) {
      return null;
    }

    return data.workspaces as any;
  } catch (err) {
    console.error('Error fetching user workspace:', err);
    return null;
  }
}
