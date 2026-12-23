import { apiFetch } from './client'

export type OrganizationType = 'ADVERTISER' | 'STATION'
export type OrganizationRole = 'OWNER' | 'MANAGER' | 'MEMBER'
export type OrganizationVerificationStatus =
  | 'UNVERIFIED'
  | 'PENDING'
  | 'NEEDS_INFO'
  | 'REJECTED'
  | 'VERIFIED'
  | 'SUSPENDED'
export type OrganizationVerificationDecision = 'VERIFIED' | 'NEEDS_INFO' | 'REJECTED' | 'SUSPENDED'

export interface Organization {
  id: string
  name: string
  orgType: OrganizationType
  taxCode: string | null
  contactPhone: string | null
  verificationStatus: OrganizationVerificationStatus
  canBid: boolean
  myRole: OrganizationRole
  createdAt: string
}

export interface CreateOrganizationInput {
  name: string
  orgType: OrganizationType
  taxCode?: string
  contactPhone?: string
}

export interface Verification {
  id: string
  organizationId: string
  documentUrl: string
  businessLicenseNo: string | null
  note: string | null
  decision: OrganizationVerificationDecision | null
  decisionNote: string | null
  reviewedAt: string | null
  createdAt: string
}

export interface PendingVerification {
  verificationId: string
  organizationId: string
  organizationName: string
  organizationType: OrganizationType
  taxCode: string | null
  contactPhone: string | null
  documentUrl: string
  businessLicenseNo: string | null
  submitterNote: string | null
  submittedAt: string
}

export interface SubmitVerificationInput {
  documentUrl: string
  businessLicenseNo?: string
  note?: string
}

export interface ReviewVerificationInput {
  decision: OrganizationVerificationDecision
  decisionNote?: string
}

export const organizationsApi = {
  create: (input: CreateOrganizationInput) =>
    apiFetch<Organization>('/api/organizations', {
      method: 'POST',
      body: input,
    }),

  listMine: () => apiFetch<Organization[]>('/api/organizations/me'),

  submitVerification: (orgId: string, input: SubmitVerificationInput) =>
    apiFetch<Verification>(`/api/organizations/${orgId}/verification`, {
      method: 'POST',
      body: input,
    }),

  listVerifications: (orgId: string) =>
    apiFetch<Verification[]>(`/api/organizations/${orgId}/verification`),

  listPendingVerifications: () =>
    apiFetch<PendingVerification[]>('/api/organizations/verifications/pending'),

  reviewVerification: (orgId: string, input: ReviewVerificationInput) =>
    apiFetch<Verification>(`/api/organizations/${orgId}/verification/decision`, {
      method: 'PATCH',
      body: input,
    }),
}
