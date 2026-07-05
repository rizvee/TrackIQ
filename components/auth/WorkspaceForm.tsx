'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';

import { workspaceSchema, type WorkspaceInput } from '@/lib/validations/auth';
import { createWorkspace } from '@/lib/actions/workspace';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';

export default function WorkspaceForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [isSlugManuallyEdited, setIsSlugManuallyEdited] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<WorkspaceInput>({
    resolver: zodResolver(workspaceSchema),
    defaultValues: {
      name: '',
      slug: '',
    },
  });

  const workspaceName = watch('name');

  // Auto-generate slug from workspace name if not manually edited by the user
  useEffect(() => {
    if (!isSlugManuallyEdited && workspaceName) {
      const generatedSlug = workspaceName
        .toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^a-z0-9-]/g, '')
        .slice(0, 50);
      setValue('slug', generatedSlug, { shouldValidate: true });
    }
  }, [workspaceName, isSlugManuallyEdited, setValue]);

  const onSubmit = async (data: WorkspaceInput) => {
    setError(null);
    setIsPending(true);
    try {
      const res = await createWorkspace(data);
      if (res?.error) {
        setError(res.error);
      }
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setIsPending(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {error && (
        <Alert variant="destructive" className="animate-in fade-in slide-in-from-top-1 duration-200">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-2">
        <Label htmlFor="name">Workspace Name</Label>
        <Input
          id="name"
          type="text"
          placeholder="e.g. My Agency"
          disabled={isPending}
          className="bg-white/50 dark:bg-black/50"
          {...register('name')}
        />
        {errors.name && (
          <p className="text-sm text-red-500 font-medium">{errors.name.message}</p>
        )}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="slug">Workspace URL Slug</Label>
        <div className="flex items-center">
          <span className="text-sm text-gray-500 bg-gray-100 dark:bg-gray-800 px-3 py-2 border border-r-0 rounded-l-md select-none font-mono">
            trackiq.app/
          </span>
          <Input
            id="slug"
            type="text"
            placeholder="my-agency"
            disabled={isPending}
            className="rounded-l-none bg-white/50 dark:bg-black/50 font-mono"
            {...register('slug', {
              onChange: () => setIsSlugManuallyEdited(true),
            })}
          />
        </div>
        <p className="text-xs text-gray-500">
          Lowercase letters, numbers, and hyphens only.
        </p>
        {errors.slug && (
          <p className="text-sm text-red-500 font-medium">{errors.slug.message}</p>
        )}
      </div>

      <Button type="submit" disabled={isPending} className="w-full mt-2 cursor-pointer">
        {isPending ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Creating workspace...
          </>
        ) : (
          'Create Workspace & Continue'
        )}
      </Button>
    </form>
  );
}
