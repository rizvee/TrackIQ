import { type NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { encryptToken } from '@/lib/utils/encryption';
import { MetaAPIClient } from '@/lib/meta/client';

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const code = searchParams.get('code');
  const state = searchParams.get('state');

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const errorRedirect = `${appUrl}/dashboard?error=meta_auth_failed`;

  if (!code || !state) {
    return NextResponse.redirect(errorRedirect);
  }

  let workspaceId: string;
  try {
    workspaceId = decodeURIComponent(state);
  } catch {
    return NextResponse.redirect(errorRedirect);
  }

  const appId = process.env.META_APP_ID;
  const appSecret = process.env.META_APP_SECRET;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

  if (!appId || !appSecret || !serviceRoleKey || !supabaseUrl) {
    console.error('Missing configuration variables for Meta OAuth callback');
    return NextResponse.redirect(`${appUrl}/dashboard?error=meta_config_missing`);
  }

  const callbackUrl = `${appUrl}/api/integrations/meta/callback`;

  try {
    // 1. Exchange code for short-lived token
    const tokenExchangeUrl = `https://graph.facebook.com/v20.0/oauth/access_token?client_id=${appId}&redirect_uri=${encodeURIComponent(callbackUrl)}&client_secret=${appSecret}&code=${code}`;
    const exchangeRes = await fetch(tokenExchangeUrl);
    const exchangeData = await exchangeRes.json();

    if (exchangeData.error || !exchangeData.access_token) {
      console.error('Meta short-lived token exchange failed:', exchangeData.error);
      return NextResponse.redirect(`${appUrl}/dashboard?error=meta_token_failed`);
    }

    const shortLivedToken = exchangeData.access_token;
    let finalAccessToken = shortLivedToken;

    // 2. Exchange short-lived token for long-lived token
    try {
      const longLivedExchangeUrl = `https://graph.facebook.com/v20.0/oauth/access_token?grant_type=fb_exchange_token&client_id=${appId}&client_secret=${appSecret}&fb_exchange_token=${shortLivedToken}`;
      const longLivedRes = await fetch(longLivedExchangeUrl);
      const longLivedData = await longLivedRes.json();
      
      if (longLivedData.access_token) {
        finalAccessToken = longLivedData.access_token;
      }
    } catch (err) {
      console.warn('Meta long-lived token exchange failed, falling back to short-lived token:', err);
    }

    // 3. Encrypt the access token
    const encryptedToken = encryptToken(finalAccessToken);

    // 4. Initialize Supabase Client with Service Role
    const serviceSupabase = createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    // 5. Upsert integration record
    const { data: integration, error: integrationError } = await serviceSupabase
      .from('integrations')
      .upsert({
        workspace_id: workspaceId,
        type: 'META',
        credentials_encrypted: encryptedToken,
        status: 'CONNECTED',
        connected_at: new Date().toISOString(),
      }, {
        onConflict: 'workspace_id,type',
      })
      .select('id')
      .single();

    if (integrationError || !integration) {
      console.error('Failed to upsert Meta integration:', integrationError);
      return NextResponse.redirect(`${appUrl}/dashboard?error=db_integration_failed`);
    }

    // 6. Fetch Meta Ad Accounts and sync (non-blocking)
    try {
      const metaClient = new MetaAPIClient(finalAccessToken);
      const adAccounts = await metaClient.getAdAccounts();

      if (adAccounts.length > 0) {
        const adAccountsToUpsert = adAccounts.map((acc) => ({
          integration_id: integration.id,
          account_id: `act_${acc.account_id.replace('act_', '')}`, // Normalize formatting
          account_name: acc.name,
          currency: acc.currency,
          timezone: acc.timezone_name,
        }));

        const { error: accountsError } = await serviceSupabase
          .from('meta_accounts')
          .upsert(adAccountsToUpsert, {
            onConflict: 'account_id',
          });

        if (accountsError) {
          console.error('Failed to sync Meta ad accounts in callback:', accountsError);
        }
      }
    } catch (syncErr) {
      console.error('Error syncing Meta ad accounts in callback:', syncErr);
      // Proceed without blocking: connection remains valid even if account sync fails
    }

    return NextResponse.redirect(`${appUrl}/dashboard?connected=meta`);

  } catch (err: any) {
    console.error('Meta OAuth callback unexpected error:', err);
    return NextResponse.redirect(`${appUrl}/dashboard?error=meta_unexpected_error`);
  }
}
