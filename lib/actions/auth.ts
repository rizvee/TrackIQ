'use server';

import { redirect } from 'next/navigation';
import { getSupabaseServerClient } from '@/lib/supabase/server';
import type { LoginInput, RegisterInput } from '@/lib/validations/auth';

export async function signUp(data: RegisterInput) {
  try {
    const supabase = await getSupabaseServerClient();
    const { error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/auth/callback`,
        data: {
          full_name: data.full_name,
        },
      },
    });

    if (error) {
      return { error: error.message };
    }

    return { success: true };
  } catch (err: any) {
    return { error: err.message || 'An unexpected error occurred during signup.' };
  }
}

export async function signIn(data: LoginInput) {
  try {
    const supabase = await getSupabaseServerClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    });

    if (error) {
      return { error: error.message };
    }

    return { success: true };
  } catch (err: any) {
    return { error: err.message || 'An unexpected error occurred during login.' };
  }
}

export async function signOut() {
  try {
    const supabase = await getSupabaseServerClient();
    await supabase.auth.signOut();
  } catch (err) {
    console.error('Error during sign out:', err);
  }
  redirect('/login');
}
