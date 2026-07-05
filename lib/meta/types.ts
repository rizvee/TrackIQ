export interface MetaAdAccount {
  id: string;
  account_id: string;
  name: string;
  currency: string;
  timezone_name: string;
  account_status: number;
}

export interface MetaCampaign {
  id: string;
  name: string;
  status: string;
  objective: string;
  start_time?: string;
}

export interface MetaActionValue {
  action_type: string;
  value: string;
}

export interface MetaInsights {
  spend: string;
  impressions: string;
  clicks: string;
  reach: string;
  actions?: MetaActionValue[];
  action_values?: MetaActionValue[];
  cost_per_action_type?: MetaActionValue[];
}

export interface MetaSummaryResponse {
  connected: boolean;
  error?: string;
  noAccounts?: boolean;
  accountName?: string;
  accountId?: string;
  spend?: number;
  impressions?: number;
  clicks?: number;
  ctr?: number;
  currency?: string;
  campaigns?: MetaCampaign[];
}
