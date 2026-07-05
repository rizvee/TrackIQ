'use client';

import { useState, useEffect } from 'react';
import type { MetaSummaryResponse } from '@/lib/meta/types';
import MetaConnectButton from './MetaConnectButton';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, TrendingUp, Users, MousePointerClick, Percent, Calendar } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';

interface MetaMetricsCardProps {
  workspaceId: string;
}

const FacebookIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);

export default function MetaMetricsCard({ workspaceId }: MetaMetricsCardProps) {
  const [data, setData] = useState<MetaSummaryResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/dashboard/meta/summary')
      .then((r) => {
        if (!r.ok) {
          throw new Error('Failed to fetch Meta Ads metrics');
        }
        return r.json();
      })
      .then((summary) => {
        setData(summary);
      })
      .catch((err) => {
        console.error('Error loading Meta Ads metrics:', err);
        setError(err.message || 'Failed to load');
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const formatNumber = (num?: number) => {
    if (num === undefined || num === null) return '0';
    return new Intl.NumberFormat().format(num);
  };

  const getStatusColor = (status: string) => {
    switch (status.toUpperCase()) {
      case 'ACTIVE':
        return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
      case 'PAUSED':
        return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
      case 'ARCHIVED':
        return 'bg-slate-500/10 text-slate-500 border-slate-500/20';
      default:
        return 'bg-slate-500/10 text-slate-500 border-slate-500/20';
    }
  };

  // 1. Loading State
  if (loading) {
    return (
      <Card className="border border-slate-200/50 dark:border-slate-800/50 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <div className="space-y-1">
            <CardTitle className="text-base font-semibold">Meta Ads Integration</CardTitle>
            <CardDescription>Loading metrics...</CardDescription>
          </div>
          <FacebookIcon className="size-5 text-slate-400 animate-pulse" />
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-slate-100 dark:bg-slate-800/50 animate-pulse rounded-xl h-20" />
            ))}
          </div>
          <div className="space-y-2">
            <div className="h-4 bg-slate-100 dark:bg-slate-800/50 animate-pulse rounded w-1/3" />
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-10 bg-slate-100 dark:bg-slate-800/50 animate-pulse rounded-lg" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  // 2. Error State
  if (error) {
    return (
      <Card className="border border-red-500/20 bg-red-50/50 dark:bg-red-950/10">
        <CardContent className="pt-6">
          <Alert variant="destructive">
            <AlertCircle className="size-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>
              Failed to load Meta data: {error}. Please refresh or try again.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  // 3. Disconnected State
  if (!data || data.connected === false) {
    return (
      <Card className="border border-slate-200/50 dark:border-slate-800/50 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <div className="space-y-1">
            <CardTitle className="text-base font-semibold">Meta Ads Integration</CardTitle>
            <CardDescription>Connect Facebook account to sync campaign stats</CardDescription>
          </div>
          <FacebookIcon className="size-5 text-slate-400" />
        </CardHeader>
        <CardContent className="pt-4 flex flex-col gap-4">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Connect your Meta Ads account to see active campaigns, spend, conversion metrics, and attribution quality analysis directly in TrackIQ.
          </p>
          <MetaConnectButton workspaceId={workspaceId} connected={false} />
        </CardContent>
      </Card>
    );
  }

  // 4. No Ad Accounts Linked State
  if (data.noAccounts) {
    return (
      <Card className="border border-slate-200/50 dark:border-slate-800/50 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <div className="space-y-1">
            <CardTitle className="text-base font-semibold">Meta Ads Integration</CardTitle>
            <CardDescription>No ad accounts detected</CardDescription>
          </div>
          <FacebookIcon className="size-5 text-[#1877F2]" />
        </CardHeader>
        <CardContent className="pt-4 space-y-4">
          <Alert>
            <AlertCircle className="size-4" />
            <AlertTitle>No Ad Accounts Found</AlertTitle>
            <AlertDescription>
              We successfully connected to your Meta profile, but could not find any active ad accounts. Please verify that your profile has access to an ad account in the Meta Business Manager.
            </AlertDescription>
          </Alert>
          <MetaConnectButton workspaceId={workspaceId} connected={true} />
        </CardContent>
      </Card>
    );
  }

  // 5. Connected Main State
  return (
    <Card className="border border-slate-200/50 dark:border-slate-800/50 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md shadow-sm">
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <CardTitle className="text-lg font-bold tracking-tight">Meta Ads Dashboard</CardTitle>
            <Badge variant="outline" className="bg-[#1877F2]/5 text-[#1877F2] border-[#1877F2]/20 font-medium">
              Meta API v20.0
            </Badge>
          </div>
          <CardDescription className="text-xs flex items-center gap-1">
            <Calendar className="size-3" />
            Last 30 days &bull; Account: <span className="font-semibold text-slate-700 dark:text-slate-300">{data.accountName}</span> ({data.accountId})
          </CardDescription>
        </div>
        <FacebookIcon className="size-6 text-[#1877F2] drop-shadow-sm" />
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* KPI Grid (2x2) */}
        <div className="grid grid-cols-2 gap-4">
          {/* Spend */}
          <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20">
            <div className="flex items-center justify-between text-slate-400 dark:text-slate-500 mb-1">
              <span className="text-xs font-semibold uppercase tracking-wider">Spend</span>
              <TrendingUp className="size-3.5" />
            </div>
            <div className="text-lg font-extrabold text-slate-900 dark:text-slate-100">
              {data.spend?.toFixed(2) || '0.00'} <span className="text-xs font-bold text-slate-400">{data.currency}</span>
            </div>
          </div>

          {/* CTR */}
          <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20">
            <div className="flex items-center justify-between text-slate-400 dark:text-slate-500 mb-1">
              <span className="text-xs font-semibold uppercase tracking-wider">CTR</span>
              <Percent className="size-3.5" />
            </div>
            <div className="text-lg font-extrabold text-slate-900 dark:text-slate-100">
              {data.ctr?.toFixed(2) || '0.00'}%
            </div>
          </div>

          {/* Impressions */}
          <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20">
            <div className="flex items-center justify-between text-slate-400 dark:text-slate-500 mb-1">
              <span className="text-xs font-semibold uppercase tracking-wider">Impressions</span>
              <Users className="size-3.5" />
            </div>
            <div className="text-lg font-extrabold text-slate-900 dark:text-slate-100">
              {formatNumber(data.impressions)}
            </div>
          </div>

          {/* Clicks */}
          <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20">
            <div className="flex items-center justify-between text-slate-400 dark:text-slate-500 mb-1">
              <span className="text-xs font-semibold uppercase tracking-wider">Clicks</span>
              <MousePointerClick className="size-3.5" />
            </div>
            <div className="text-lg font-extrabold text-slate-900 dark:text-slate-100">
              {formatNumber(data.clicks)}
            </div>
          </div>
        </div>

        {/* Campaign List */}
        <div className="space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 px-1">
            Top Campaigns (Last 30 Days)
          </div>
          
          {data.campaigns && data.campaigns.length > 0 ? (
            <div className="border border-slate-100 dark:border-slate-800/80 rounded-xl overflow-hidden divide-y divide-slate-100 dark:divide-slate-800/80 bg-white/50 dark:bg-black/20">
              {data.campaigns.map((camp) => (
                <div key={camp.id} className="flex items-center justify-between p-3.5 hover:bg-slate-50/40 dark:hover:bg-slate-900/40 transition-colors">
                  <div className="flex flex-col gap-1 w-2/3">
                    <span className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate" title={camp.name}>
                      {camp.name}
                    </span>
                    <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                      Objective: {camp.objective?.replace(/_/g, ' ')}
                    </span>
                  </div>
                  
                  <Badge variant="outline" className={getStatusColor(camp.status)}>
                    {camp.status}
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-6 text-center text-sm text-slate-400 dark:text-slate-500 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
              No recent campaigns found
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
