import { NextResponse, type NextRequest } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get('code');

  if (code) {
    try {
      const supabase = await getSupabaseServerClient();
      const { data: { user }, error: authError } = await supabase.auth.exchangeCodeForSession(code);

      if (authError || !user) {
        return NextResponse.redirect(new URL('/login?error=auth_callback_failed', request.url));
      }

      // Check if user is associated with any workspace
      const { data: memberData, error: dbError } = await supabase
        .from('workspace_members')
        .select('workspace_id')
        .eq('user_id', user.id)
        .limit(1)
        .maybeSingle();

      if (dbError) {
        // Log error but proceed to onboarding to avoid lockouts
        console.error('Error fetching workspace member status:', dbError);
        return NextResponse.redirect(new URL('/onboarding', request.url));
      }

      if (memberData?.workspace_id) {
        return NextResponse.redirect(new URL('/dashboard', request.url));
      } else {
        return NextResponse.redirect(new URL('/onboarding', request.url));
      }
    } catch (err) {
      console.error('Auth callback exception:', err);
      return NextResponse.redirect(new URL('/login?error=auth_callback_failed', request.url));
    }
  }

  // Return to homepage/login if no code provided
  return NextResponse.redirect(new URL('/login', request.url));
}
