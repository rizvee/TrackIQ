import type { MetaAdAccount, MetaCampaign, MetaInsights } from './types';

const BASE = 'https://graph.facebook.com/v20.0';

export class MetaAPIClient {
  private token: string;

  constructor(accessToken: string) {
    this.token = accessToken;
  }

  private async request<T>(endpoint: string): Promise<T> {
    const separator = endpoint.includes('?') ? '&' : '?';
    const url = `${BASE}${endpoint}${separator}access_token=${this.token}`;
    const res = await fetch(url);
    
    let data: any;
    try {
      data = await res.json();
    } catch {
      throw new Error('Failed to parse Meta API response');
    }

    if (data.error) {
      throw new Error(data.error.message || 'Meta API error');
    }
    return data as T;
  }

  async getMe(): Promise<{ id: string; name: string }> {
    return this.request<{ id: string; name: string }>(
      '/me?fields=id,name'
    );
  }

  async getAdAccounts(): Promise<MetaAdAccount[]> {
    const res = await this.request<{ data: MetaAdAccount[] }>(
      '/me/adaccounts?fields=id,name,account_id,currency,timezone_name,account_status&limit=25'
    );
    return res.data || [];
  }

  async getCampaigns(adAccountId: string): Promise<MetaCampaign[]> {
    const cleanId = adAccountId.replace('act_', '');
    const res = await this.request<{ data: MetaCampaign[] }>(
      `/act_${cleanId}/campaigns?fields=id,name,status,objective,start_time&limit=25`
    );
    return res.data || [];
  }

  async getAccountInsights(
    adAccountId: string,
    since: string,
    until: string
  ): Promise<MetaInsights | null> {
    try {
      const cleanId = adAccountId.replace('act_', '');
      const timeRange = JSON.stringify({ since, until });
      const res = await this.request<{ data: MetaInsights[] }>(
        `/act_${cleanId}/insights?fields=spend,impressions,clicks,reach,actions&time_range=${encodeURIComponent(timeRange)}&level=account`
      );
      return res.data?.[0] || null;
    } catch {
      return null;
    }
  }
}
