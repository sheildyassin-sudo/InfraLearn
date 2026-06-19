export type OrganizationRole = 'owner' | 'admin' | 'member' | 'viewer';

export interface Organization {
  id: string;
  name: string;
  slug: string;
  ownerId: string;
  plan: 'free' | 'pro' | 'enterprise';
  seatCount: number;
  createdAt: string;
}

export interface OrganizationMember {
  id: string;
  organizationId: string;
  userId: string;
  role: OrganizationRole;
  joinedAt: string;
}

export interface OrganizationQuota {
  maxMembers: number;
  maxCourses: number;
  maxStorageGb: number;
  features: string[];
}

export const planQuotas: Record<Organization['plan'], OrganizationQuota> = {
  free: {
    maxMembers: 5,
    maxCourses: 10,
    maxStorageGb: 1,
    features: ['basic_analytics', 'community_support'],
  },
  pro: {
    maxMembers: 50,
    maxCourses: 100,
    maxStorageGb: 50,
    features: ['advanced_analytics', 'priority_support', 'custom_branding', 'sso'],
  },
  enterprise: {
    maxMembers: Infinity,
    maxCourses: Infinity,
    maxStorageGb: Infinity,
    features: ['advanced_analytics', 'priority_support', 'custom_branding', 'sso', 'audit_logs', 'dedicated_support', 'sla', 'custom_integrations'],
  },
};
