import { type NextRequest, NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabase/server';
import { getUserWorkspace } from '@/lib/actions/workspace';
import { decryptToken } from '@/lib/utils/encryption';
import { MetaAPIClient } from '@/lib/meta/client';
import type { MetaSummaryResponse } from '@/lib/meta/types';

export async function GET(request: NextRequest) {
  try {
    // 1. Verify user session
    const supabase = await getSupabaseServerClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 2. Get workspace
    const workspace = await getUserWorkspace(user.id);
    if (!workspace) {
      return NextResponse.json({ error: 'Workspace not found' }, { status: 404 });
    }

    // 3. Fetch META integration from database
    const { data: integration, error: integrationError } = await supabase
      .from('integrations')
      .select('*')
      .eq('workspace_id', workspace.id)
      .eq('type', 'META')
      .maybeSingle();

    if (integrationError || !integration || integration.status !== 'CONNECTED') {
      return NextResponse.json<MetaSummaryResponse>({ connected: false });
    }

    // 4. Decrypt access token
    let accessToken: string;
    try {
      accessToken = decryptToken(integration.credentials_encrypted);
    } catch (err) {
      console.error('Failed to decrypt Meta access token:', err);
      return NextResponse.json<MetaSummaryResponse>({ connected: false, error: 'token_invalid' });
    }

    // 5. Fetch linked ad accounts
    const { data: accounts, error: accountsError } = await supabase
      .from('meta_accounts')
      .select('*')
      .eq('integration_id', integration.id);

    if (accountsError || !accounts || accounts.length === 0) {
      return NextResponse.json<MetaSummaryResponse>({ connected: true, noAccounts: true });
    }

    // 6. Get accountId from query param or use the first linked account
    const queryAccountId = request.nextUrl.searchParams.get('accountId');
    const selectedAccount = queryAccountId 
      ? (accounts.find(acc => acc.account_id === queryAccountId) || accounts[0])
      : accounts[0];

    const accountId = selectedAccount.account_id;

    // 7. Build date range (last 30 days)
    const today = new Date();
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(today.getDate() - 30);

    const formatDate = (date: Date) => date.toISOString().split('T')[0];
    const since = formatDate(thirtyDaysAgo);
    const until = formatDate(today);

    // 8. Fetch insights and campaigns from Meta API in parallel
    const metaClient = new MetaAPIClient(accessToken);
    const [insights, campaigns] = await Promise.all([
      metaClient.getAccountInsights(accountId, since, until),
      metaClient.getCampaigns(accountId),
    ]);

    // 9. Calculate CTR
    const clicks = parseInt(insights?.clicks || '0', 10);
    const impressions = parseInt(insights?.impressions || '0', 10);
    const ctr = impressions > 0 ? (clicks / impressions) * 100 : 0;

    // 10. Format and return MetaSummaryResponse
    const responseData: MetaSummaryResponse = {
      connected: true,
      accountName: selectedAccount.account_name,
      accountId,
      spend: parseFloat(insights?.spend || '0'),
      impressions,
      clicks,
      ctr: Math.round(ctr * 100) / 100, // 2 decimal places
      currency: selectedAccount.currency || 'USD',
      campaigns: campaigns.slice(0, 5),
    };

    return NextResponse.json(responseData);

  } catch (err: any) {
    console.error('Error fetching Meta summary metrics:', err);
    return NextResponse.json(
      { error: err.message || 'Failed to retrieve Meta summary' },
      { status: 500 }
    );
  }
}
