import { Injectable, NotFoundException } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { CreateClaimDto, UpdateClaimStatusDto, ClaimResponseDto, ClaimStatus, ClaimType, PaginatedClaimsResponseDto } from './dto/claim.dto';

@Injectable()
export class ClaimsService {
  private claims: ClaimResponseDto[] = [];

  constructor() {
    this.seedData();
  }

  private seedData() {
    const sampleClaims: ClaimResponseDto[] = [
      // Health Insurance Claims
      {
        id: 'claim-001',
        type: 'health' as any,
        policyNumber: 'POL-2024-001',
        amount: 5000,
        description: 'Emergency surgery for appendicitis',
        status: ClaimStatus.APPROVED,
        createdAt: new Date('2024-01-15'),
        updatedAt: new Date('2024-01-20'),
        createdBy: 'admin',
      },
      {
        id: 'claim-002',
        type: 'health' as any,
        policyNumber: 'POL-2024-005',
        amount: 2500,
        description: 'Dental treatment and crown replacement',
        status: ClaimStatus.APPROVED,
        createdAt: new Date('2024-01-12'),
        updatedAt: new Date('2024-01-18'),
        createdBy: 'admin',
      },
      {
        id: 'claim-003',
        type: 'health' as any,
        policyNumber: 'POL-2024-009',
        amount: 1200,
        description: 'Physical therapy sessions',
        status: ClaimStatus.UNDER_REVIEW,
        createdAt: new Date('2024-01-25'),
        updatedAt: new Date('2024-01-26'),
        createdBy: 'admin',
      },
      
      // Auto Insurance Claims
      {
        id: 'claim-004',
        type: 'auto' as any,
        policyNumber: 'POL-2024-002',
        amount: 3500,
        description: 'Vehicle accident repair - front bumper damage',
        status: ClaimStatus.PENDING,
        createdAt: new Date('2024-01-18'),
        updatedAt: new Date('2024-01-18'),
        createdBy: 'admin',
      },
      {
        id: 'claim-005',
        type: 'auto' as any,
        policyNumber: 'POL-2024-006',
        amount: 7200,
        description: 'Total loss due to collision',
        status: ClaimStatus.APPROVED,
        createdAt: new Date('2024-01-10'),
        updatedAt: new Date('2024-01-22'),
        createdBy: 'admin',
      },
      {
        id: 'claim-006',
        type: 'auto' as any,
        policyNumber: 'POL-2024-010',
        amount: 950,
        description: 'Windshield replacement due to hail damage',
        status: ClaimStatus.APPROVED,
        createdAt: new Date('2024-01-20'),
        updatedAt: new Date('2024-01-21'),
        createdBy: 'admin',
      },
      
      // Home Insurance Claims
      {
        id: 'claim-007',
        type: 'home' as any,
        policyNumber: 'POL-2024-003',
        amount: 8000,
        description: 'Water damage repair in basement',
        status: ClaimStatus.UNDER_REVIEW,
        createdAt: new Date('2024-01-20'),
        updatedAt: new Date('2024-01-22'),
        createdBy: 'admin',
      },
      {
        id: 'claim-008',
        type: 'home' as any,
        policyNumber: 'POL-2024-007',
        amount: 12500,
        description: 'Fire damage to kitchen and dining room',
        status: ClaimStatus.APPROVED,
        createdAt: new Date('2024-01-08'),
        updatedAt: new Date('2024-01-19'),
        createdBy: 'admin',
      },
      {
        id: 'claim-009',
        type: 'home' as any,
        policyNumber: 'POL-2024-011',
        amount: 4200,
        description: 'Storm damage to roof and gutters',
        status: ClaimStatus.PENDING,
        createdAt: new Date('2024-01-23'),
        updatedAt: new Date('2024-01-23'),
        createdBy: 'admin',
      },
      
      // Life Insurance Claims
      {
        id: 'claim-010',
        type: 'life' as any,
        policyNumber: 'POL-2024-004',
        amount: 15000,
        description: 'Life insurance benefit claim',
        status: ClaimStatus.REJECTED,
        createdAt: new Date('2024-01-10'),
        updatedAt: new Date('2024-01-25'),
        createdBy: 'admin',
      },
      {
        id: 'claim-011',
        type: 'life' as any,
        policyNumber: 'POL-2024-008',
        amount: 25000,
        description: 'Accidental death benefit claim',
        status: ClaimStatus.UNDER_REVIEW,
        createdAt: new Date('2024-01-14'),
        updatedAt: new Date('2024-01-24'),
        createdBy: 'admin',
      },
      
      // Additional Recent Claims
      {
        id: 'claim-012',
        type: 'health' as any,
        policyNumber: 'POL-2024-012',
        amount: 800,
        description: 'Prescription medication coverage',
        status: ClaimStatus.PENDING,
        createdAt: new Date('2024-01-26'),
        updatedAt: new Date('2024-01-26'),
        createdBy: 'admin',
      },
      {
        id: 'claim-013',
        type: 'auto' as any,
        policyNumber: 'POL-2024-013',
        amount: 1500,
        description: 'Theft of vehicle accessories',
        status: ClaimStatus.REJECTED,
        createdAt: new Date('2024-01-24'),
        updatedAt: new Date('2024-01-27'),
        createdBy: 'admin',
      },
      {
        id: 'claim-014',
        type: 'home' as any,
        policyNumber: 'POL-2024-014',
        amount: 3200,
        description: 'Burglary - stolen electronics and jewelry',
        status: ClaimStatus.APPROVED,
        createdAt: new Date('2024-01-22'),
        updatedAt: new Date('2024-01-27'),
        createdBy: 'admin',
      },
      {
        id: 'claim-015',
        type: 'health' as any,
        policyNumber: 'POL-2024-015',
        amount: 6500,
        description: 'Specialist consultation and MRI scan',
        status: ClaimStatus.UNDER_REVIEW,
        createdAt: new Date('2024-01-27'),
        updatedAt: new Date('2024-01-27'),
        createdBy: 'admin',
      },
    ];

    this.claims = sampleClaims;
  }

  async findAll(): Promise<ClaimResponseDto[]> {
    return this.claims;
  }

  async findOne(id: string): Promise<ClaimResponseDto> {
    const claim = this.claims.find(claim => claim.id === id);
    if (!claim) {
      throw new NotFoundException(`Claim with ID ${id} not found`);
    }
    return claim;
  }

  async create(createClaimDto: CreateClaimDto, userId: string): Promise<ClaimResponseDto> {
    // Generate sequential claim ID
    const nextClaimNumber = this.getNextClaimNumber();
    
    const newClaim: ClaimResponseDto = {
      id: `claim-${nextClaimNumber.toString().padStart(3, '0')}`,
      ...createClaimDto,
      status: ClaimStatus.PENDING,
      createdAt: new Date(),
      updatedAt: new Date(),
      createdBy: userId,
    };

    this.claims.push(newClaim);
    return newClaim;
  }

  private getNextClaimNumber(): number {
    // Find the highest existing claim number
    let maxNumber = 0;
    
    this.claims.forEach(claim => {
      if (claim.id.startsWith('claim-')) {
        const numberPart = claim.id.replace('claim-', '');
        const claimNumber = parseInt(numberPart, 10);
        if (!isNaN(claimNumber) && claimNumber > maxNumber) {
          maxNumber = claimNumber;
        }
      }
    });
    
    return maxNumber + 1;
  }

  async updateStatus(id: string, updateStatusDto: UpdateClaimStatusDto): Promise<ClaimResponseDto> {
    const claimIndex = this.claims.findIndex(claim => claim.id === id);
    if (claimIndex === -1) {
      throw new NotFoundException(`Claim with ID ${id} not found`);
    }

    this.claims[claimIndex] = {
      ...this.claims[claimIndex],
      status: updateStatusDto.status,
      reason: updateStatusDto.reason,
      updatedAt: new Date(),
    };

    return this.claims[claimIndex];
  }

  async getClaimsByStatus(status: ClaimStatus): Promise<ClaimResponseDto[]> {
    return this.claims.filter(claim => claim.status === status);
  }

  async findFiltered(filters: {
    status?: ClaimStatus;
    type?: ClaimType;
    page?: number;
    limit?: number;
  }): Promise<PaginatedClaimsResponseDto> {
    let results = [...this.claims];

    if (filters.status) {
      results = results.filter(c => c.status === filters.status);
    }
    if (filters.type) {
      results = results.filter(c => c.type === filters.type);
    }

    const total = results.length;
    const page = filters.page ?? 1;
    const limit = filters.limit ?? total || 1;
    const totalPages = Math.ceil(total / limit);
    const start = (page - 1) * limit;
    const data = results.slice(start, start + limit);

    return { data, total, page, limit, totalPages };
  }

  async getClaimsCount(): Promise<{
    total: number;
    pending: number;
    approved: number;
    rejected: number;
    underReview: number;
  }> {
    const total = this.claims.length;
    const pending = this.claims.filter(c => c.status === ClaimStatus.PENDING).length;
    const approved = this.claims.filter(c => c.status === ClaimStatus.APPROVED).length;
    const rejected = this.claims.filter(c => c.status === ClaimStatus.REJECTED).length;
    const underReview = this.claims.filter(c => c.status === ClaimStatus.UNDER_REVIEW).length;

    return { total, pending, approved, rejected, underReview };
  }
}
