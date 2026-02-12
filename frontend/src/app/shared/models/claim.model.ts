export enum ClaimType {
  HEALTH = 'health',
  AUTO = 'auto',
  HOME = 'home',
  LIFE = 'life'
}

export enum ClaimStatus {
  PENDING = 'pending',
  UNDER_REVIEW = 'under_review',
  APPROVED = 'approved',
  REJECTED = 'rejected'
}

export interface Claim {
  id: string;
  type: ClaimType;
  policyNumber: string;
  amount: number;
  description: string;
  status: ClaimStatus;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
}

export interface CreateClaimRequest {
  type: ClaimType;
  policyNumber: string;
  amount: number;
  description: string;
}

export interface UpdateClaimStatusRequest {
  status: ClaimStatus;
  reason?: string;
}
