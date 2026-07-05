'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, Loader2 } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface MetaConnectButtonProps {
  workspaceId: string;
  connected: boolean;
}

export default function MetaConnectButton({ workspaceId, connected }: MetaConnectButtonProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleConnect = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/integrations/meta/connect?workspaceId=${workspaceId}`);
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to initialize Meta connection');
      }
      
      const { url } = await res.json();
      if (!url) {
        throw new Error('OAuth URL not returned by server');
      }

      window.location.href = url;
    } catch (err: any) {
      console.error('Meta connection error:', err);
      setError(err.message || 'Failed to connect Meta Ads. Please try again.');
      setIsLoading(false);
    }
  };

  if (connected) {
    return (
      <div className="flex items-center gap-2">
        <Badge variant="default" className="bg-emerald-500/10 text-emerald-500 dark:bg-emerald-500/20 hover:bg-emerald-500/20 border-emerald-500/20 gap-1.5 py-1 px-2.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          Connected
        </Badge>
        <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Meta Ads</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 w-full">
      {error && (
        <Alert variant="destructive" className="py-2.5">
          <AlertCircle className="size-4" />
          <AlertDescription className="text-xs">{error}</AlertDescription>
        </Alert>
      )}
      
      <Button
        onClick={handleConnect}
        disabled={isLoading}
        className="w-full sm:w-auto font-medium cursor-pointer"
      >
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Connecting...
          </>
        ) : (
          'Connect Meta Ads'
        )}
      </Button>
    </div>
  );
}
