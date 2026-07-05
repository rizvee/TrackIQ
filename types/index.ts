// TrackIQ domain type definitions
// All core interfaces and enums for the platform

export enum IntegrationType {
  META = 'META',
  GA4 = 'GA4',
  GTM = 'GTM',
}

export enum Plan {
  FREE = 'FREE',
  STARTER = 'STARTER',
  GROWTH = 'GROWTH',
  AGENCY = 'AGENCY',
}

export enum PaymentGateway {
  SSLCOMMERZ = 'SSLCOMMERZ',
  STRIPE = 'STRIPE',
}

export enum RecommendationSeverity {
  CRITICAL = 'CRITICAL',
  HIGH = 'HIGH',
  MEDIUM = 'MEDIUM',
  LOW = 'LOW',
}

export enum RecommendationStatus {
  PENDING = 'PENDING',
  ACKNOWLEDGED = 'ACKNOWLEDGED',
  RESOLVED = 'RESOLVED',
  DISMISSED = 'DISMISSED',
}

export enum ReportType {
  AD_PERFORMANCE = 'AD_PERFORMANCE',
  CAPI_HEALTH = 'CAPI_HEALTH',
  AUDIENCE_INSIGHTS = 'AUDIENCE_INSIGHTS',
  CONVERSION_SUMMARY = 'CONVERSION_SUMMARY',
}

export interface User {
  id: string;
  email: string;
  fullName: string | null;
  avatarUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  ownerId: string;
  plan: Plan;
  createdAt: string;
  updatedAt: string;
}

export interface WorkspaceMember {
  workspaceId: string;
  userId: string;
  role: 'owner' | 'admin' | 'member';
  joinedAt: string;
}

export interface Integration {
  id: string;
  workspaceId: string;
  type: IntegrationType;
  name: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MetaAccount {
  id: string;
  integrationId: string;
  workspaceId: string;
  adAccountId: string;
  adAccountName: string;
  accessToken: string; // encrypted at rest
  pixelId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface GA4Property {
  id: string;
  integrationId: string;
  workspaceId: string;
  propertyId: string;
  propertyName: string;
  measurementId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CAPIStatus {
  connected: boolean;
  lastEventSentAt: string | null;
  matchQualityScore: number | null; // 0–10 scale
  deduplicationEnabled: boolean;
  testEventCode: string | null;
}

export interface Report {
  id: string;
  workspaceId: string;
  type: ReportType;
  title: string;
  data: Record<string, unknown>;
  generatedAt: string;
  periodStart: string;
  periodEnd: string;
}

export interface Recommendation {
  id: string;
  workspaceId: string;
  integrationId: string | null;
  severity: RecommendationSeverity;
  status: RecommendationStatus;
  title: string;
  description: string;
  actionLabel: string | null;
  actionUrl: string | null;
  resolvedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Subscription {
  id: string;
  workspaceId: string;
  plan: Plan;
  gateway: PaymentGateway;
  gatewaySubscriptionId: string | null;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  createdAt: string;
  updatedAt: string;
}
