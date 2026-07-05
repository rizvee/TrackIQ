-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- USERS (extends auth.users)
CREATE TABLE public.users (
  id UUID REFERENCES auth.users(id)
    ON DELETE CASCADE PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- WORKSPACES
CREATE TABLE public.workspaces (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  owner_id UUID REFERENCES public.users(id)
    ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- WORKSPACE MEMBERS
CREATE TABLE public.workspace_members (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  workspace_id UUID REFERENCES public.workspaces(id)
    ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.users(id)
    ON DELETE CASCADE NOT NULL,
  role TEXT DEFAULT 'MEMBER' NOT NULL,
  joined_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  UNIQUE(workspace_id, user_id)
);

-- INTEGRATIONS
CREATE TABLE public.integrations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  workspace_id UUID REFERENCES public.workspaces(id)
    ON DELETE CASCADE NOT NULL,
  type TEXT NOT NULL,
  credentials_encrypted TEXT,
  status TEXT DEFAULT 'PENDING' NOT NULL,
  connected_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  UNIQUE (workspace_id, type)
);

-- META ACCOUNTS
CREATE TABLE public.meta_accounts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  integration_id UUID REFERENCES public.integrations(id)
    ON DELETE CASCADE NOT NULL,
  account_id TEXT NOT NULL UNIQUE,
  account_name TEXT NOT NULL,
  currency TEXT,
  timezone TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- GA4 PROPERTIES
CREATE TABLE public.ga4_properties (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  integration_id UUID REFERENCES public.integrations(id)
    ON DELETE CASCADE NOT NULL,
  property_id TEXT NOT NULL,
  property_name TEXT NOT NULL,
  website_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- CAPI CONFIGS
CREATE TABLE public.capi_configs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  workspace_id UUID REFERENCES public.workspaces(id)
    ON DELETE CASCADE NOT NULL,
  pixel_id TEXT NOT NULL,
  access_token_encrypted TEXT NOT NULL,
  test_event_code TEXT,
  status TEXT DEFAULT 'INACTIVE' NOT NULL,
  health_score INTEGER DEFAULT 0,
  last_checked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- REPORTS
CREATE TABLE public.reports (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  workspace_id UUID REFERENCES public.workspaces(id)
    ON DELETE CASCADE NOT NULL,
  type TEXT NOT NULL,
  date_from DATE NOT NULL,
  date_to DATE NOT NULL,
  data_json JSONB NOT NULL DEFAULT '{}',
  generated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- RECOMMENDATIONS
CREATE TABLE public.recommendations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  workspace_id UUID REFERENCES public.workspaces(id)
    ON DELETE CASCADE NOT NULL,
  type TEXT NOT NULL,
  severity TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  auto_fixable BOOLEAN DEFAULT FALSE NOT NULL,
  status TEXT DEFAULT 'OPEN' NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  resolved_at TIMESTAMPTZ
);

-- SUBSCRIPTIONS
CREATE TABLE public.subscriptions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  workspace_id UUID REFERENCES public.workspaces(id)
    ON DELETE CASCADE UNIQUE NOT NULL,
  plan TEXT DEFAULT 'FREE' NOT NULL,
  status TEXT DEFAULT 'ACTIVE' NOT NULL,
  payment_gateway TEXT,
  gateway_ref TEXT,
  starts_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  ends_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- AUDIT LOGS
CREATE TABLE public.audit_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  workspace_id UUID REFERENCES public.workspaces(id)
    ON DELETE CASCADE,
  user_id UUID REFERENCES public.users(id)
    ON DELETE SET NULL,
  action TEXT NOT NULL,
  resource_type TEXT,
  resource_id TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Indexes for performance
CREATE INDEX idx_workspaces_owner ON public.workspaces(owner_id);
CREATE INDEX idx_workspace_members_workspace ON public.workspace_members(workspace_id);
CREATE INDEX idx_workspace_members_user ON public.workspace_members(user_id);
CREATE INDEX idx_integrations_workspace ON public.integrations(workspace_id);
CREATE INDEX idx_integrations_type ON public.integrations(type);
CREATE INDEX idx_recommendations_workspace ON public.recommendations(workspace_id);
CREATE INDEX idx_recommendations_status ON public.recommendations(status);
CREATE INDEX idx_audit_logs_workspace ON public.audit_logs(workspace_id);
CREATE INDEX idx_audit_logs_created ON public.audit_logs(created_at DESC);
CREATE INDEX idx_reports_workspace ON public.reports(workspace_id);

-- Enable RLS on all tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workspaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workspace_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.integrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meta_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ga4_properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.capi_configs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- USERS policies
CREATE POLICY "Users can view own profile"
  ON public.users FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.users FOR UPDATE
  USING (auth.uid() = id);

-- WORKSPACES policies
-- Helper function to check membership without triggering RLS recursion
CREATE OR REPLACE FUNCTION public.check_workspace_membership(workspace_id uuid, user_id uuid)
RETURNS boolean SECURITY DEFINER AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.workspace_members
    WHERE workspace_id = $1 AND user_id = $2
  );
END;
$$ LANGUAGE plpgsql;

-- WORKSPACES policies
CREATE POLICY "Members can view workspace"
  ON public.workspaces FOR SELECT
  USING (
    owner_id = auth.uid() OR
    public.check_workspace_membership(id, auth.uid())
  );

CREATE POLICY "Owner can update workspace"
  ON public.workspaces FOR UPDATE
  USING (owner_id = auth.uid());

CREATE POLICY "Authenticated users can create workspace"
  ON public.workspaces FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

-- WORKSPACE MEMBERS policies
CREATE POLICY "Members can view workspace members"
  ON public.workspace_members FOR SELECT
  USING (
    auth.uid() = user_id OR
    public.check_workspace_membership(workspace_id, auth.uid())
  );

CREATE POLICY "Users can insert workspace members"
  ON public.workspace_members FOR INSERT
  WITH CHECK (
    auth.uid() = user_id OR
    public.check_workspace_membership(workspace_id, auth.uid())
  );

CREATE POLICY "Users can update workspace members"
  ON public.workspace_members FOR UPDATE
  USING (
    auth.uid() = user_id OR
    public.check_workspace_membership(workspace_id, auth.uid())
  );

CREATE POLICY "Users can delete workspace members"
  ON public.workspace_members FOR DELETE
  USING (
    auth.uid() = user_id OR
    public.check_workspace_membership(workspace_id, auth.uid())
  );

-- INTEGRATIONS policies
CREATE POLICY "Workspace members can view integrations"
  ON public.integrations FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.workspace_members
      WHERE workspace_id = integrations.workspace_id
      AND user_id = auth.uid()
    )
  );

CREATE POLICY "Workspace members can manage integrations"
  ON public.integrations FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.workspace_members
      WHERE workspace_id = integrations.workspace_id
      AND user_id = auth.uid()
    )
  );

-- META ACCOUNTS policies
CREATE POLICY "Workspace members can view meta accounts"
  ON public.meta_accounts FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.integrations i
      JOIN public.workspace_members wm
        ON wm.workspace_id = i.workspace_id
      WHERE i.id = meta_accounts.integration_id
      AND wm.user_id = auth.uid()
    )
  );

CREATE POLICY "Workspace members can manage meta accounts"
  ON public.meta_accounts FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.integrations i
      JOIN public.workspace_members wm
        ON wm.workspace_id = i.workspace_id
      WHERE i.id = meta_accounts.integration_id
      AND wm.user_id = auth.uid()
    )
  );

-- GA4 PROPERTIES policies
CREATE POLICY "Workspace members can view ga4 properties"
  ON public.ga4_properties FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.integrations i
      JOIN public.workspace_members wm
        ON wm.workspace_id = i.workspace_id
      WHERE i.id = ga4_properties.integration_id
      AND wm.user_id = auth.uid()
    )
  );

CREATE POLICY "Workspace members can manage ga4 properties"
  ON public.ga4_properties FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.integrations i
      JOIN public.workspace_members wm
        ON wm.workspace_id = i.workspace_id
      WHERE i.id = ga4_properties.integration_id
      AND wm.user_id = auth.uid()
    )
  );

-- CAPI CONFIGS policies
CREATE POLICY "Workspace members can view capi configs"
  ON public.capi_configs FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.workspace_members
      WHERE workspace_id = capi_configs.workspace_id
      AND user_id = auth.uid()
    )
  );

CREATE POLICY "Workspace members can manage capi configs"
  ON public.capi_configs FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.workspace_members
      WHERE workspace_id = capi_configs.workspace_id
      AND user_id = auth.uid()
    )
  );

-- REPORTS policies
CREATE POLICY "Workspace members can view reports"
  ON public.reports FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.workspace_members
      WHERE workspace_id = reports.workspace_id
      AND user_id = auth.uid()
    )
  );

CREATE POLICY "Workspace members can manage reports"
  ON public.reports FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.workspace_members
      WHERE workspace_id = reports.workspace_id
      AND user_id = auth.uid()
    )
  );

-- RECOMMENDATIONS policies
CREATE POLICY "Workspace members can view recommendations"
  ON public.recommendations FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.workspace_members
      WHERE workspace_id = recommendations.workspace_id
      AND user_id = auth.uid()
    )
  );

CREATE POLICY "Workspace members can manage recommendations"
  ON public.recommendations FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.workspace_members
      WHERE workspace_id = recommendations.workspace_id
      AND user_id = auth.uid()
    )
  );

-- SUBSCRIPTIONS policies
CREATE POLICY "Workspace members can view subscriptions"
  ON public.subscriptions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.workspace_members
      WHERE workspace_id = subscriptions.workspace_id
      AND user_id = auth.uid()
    )
  );

CREATE POLICY "Workspace members can manage subscriptions"
  ON public.subscriptions FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.workspace_members
      WHERE workspace_id = subscriptions.workspace_id
      AND user_id = auth.uid()
    )
  );

-- AUDIT LOGS policies
CREATE POLICY "Workspace members can view audit logs"
  ON public.audit_logs FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.workspace_members
      WHERE workspace_id = audit_logs.workspace_id
      AND user_id = auth.uid()
    )
  );

CREATE POLICY "Workspace members or system can insert audit logs"
  ON public.audit_logs FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.workspace_members
      WHERE workspace_id = audit_logs.workspace_id
      AND user_id = auth.uid()
    )
  );

-- Auto User Creation Trigger (from auth.users to public.users)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
