# InfraLearn — Enterprise Scaling Strategy

## Current State

### Organization Module (`src/enterprise/organization.ts`)
- Types: `Organization`, `OrganizationMember`, `OrganizationRole`, `OrganizationPlan`
- Roles: `owner`, `admin`, `instructor`, `member`, `viewer`
- Plans: `free`, `pro`, `enterprise`
- Plan quotas defined: max members, max courses, max storage MB, AI generation credits/month

### Feature Flags (`src/core/config/app.config.ts`)
```typescript
features: {
  aiCourseGeneration: true,
  adaptiveLearning: false,
  analytics: false,
  organizations: false,
  realtime: false,
  streaming: false,
}
```

### AppProvider (`src/core/providers/app-provider.tsx`)
- React context providing `config` and `isFeatureEnabled()`
- Integrated in root `layout.tsx`
- All client components can check feature availability

## Multi-Tenancy Architecture

### Row Level Security (Supabase)
- Organization members can only see courses owned by their organization
- RLS policies enforce: `org_id IN (SELECT org_id FROM org_members WHERE user_id = auth.uid())`
- Instructors can only CRUD courses in their organization
- Admins see all organization content

### Data Model
```
organizations
├── organization_members (user_id, org_id, role)
├── courses (instructor_id → links to org member)
├── enrollments (user_id → links to org member)
└── storage (org_id bucket partitioning)
```

## Plan Quotas

| Feature | Free | Pro | Enterprise |
|---------|------|-----|------------|
| Max Members | 5 | 50 | Unlimited |
| Max Courses | 3 | 50 | Unlimited |
| Max Storage (MB) | 100 | 5000 | Unlimited |
| AI Credits/Month | 10 | 500 | Unlimited |

## Scaling Path

### Phase 1: Organization CRUD (Toggle: `organizations`)
1. Create Supabase tables: `organizations`, `organization_members`, `organization_invitations`
2. Server actions: `createOrganization`, `inviteMember`, `removeMember`, `updateRole`
3. UI: Organization settings page, member management, invitation flow
4. RLS policies applied to all organization-scoped queries
5. Feature flag enables the entire organizations section

### Phase 2: Plan Enforcement
1. Check plan quotas before creating courses, inviting members, uploading files
2. Middleware or server action guards: `checkQuota(orgId, 'courses')`, `checkQuota(orgId, 'members')`
3. UI: Usage dashboard showing current vs. limit
4. Upgrade prompts when approaching limits

### Phase 3: Organization Analytics (Toggle: `analytics`)
1. Per-organization learning analytics
2. Completion rates, time-on-task, assessment scores
3. Export to CSV/PDF
4. Dashboard with charts (recharts or visx)

### Phase 4: Realtime Collaboration (Toggle: `realtime`)
1. Supabase Realtime channels per organization
2. Live progress tracking (instructor sees learner progress in real-time)
3. Collaborative note-taking
4. Live Q&A during lessons

### Phase 5: Enterprise SSO
1. SAML/OIDC integration via Supabase Auth
2. SSO-only mode for enterprise organizations
3. Just-in-time provisioning (auto-create org member on SSO login)
4. SCIM provisioning for user sync

## Performance Considerations

- Organization-scoped queries use RLS (no application-level filtering needed)
- Feature flag checks are synchronous (no async overhead)
- Plan quota checks should be cached (Redis or Supabase query with short TTL)
- AI credit tracking requires atomic increment (Supabase RPC function)
- Large organizations (>1000 members) may need pagination on member lists

## Data Isolation

- Storage buckets per organization (`org-{id}`)
- Course content is org-scoped via `instructor_id → org_members → org_id`
- Analytics data is org-scoped via enrollment → user → org_members
- No cross-organization data leakage possible with correct RLS policies
