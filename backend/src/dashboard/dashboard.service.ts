import { Injectable } from '@nestjs/common';
import { ClaimsService } from '../claims/claims.service';
import { DashboardMetricsDto } from './dto/dashboard.dto';

@Injectable()
export class DashboardService {
  constructor(private claimsService: ClaimsService) {}

  async getMetrics(): Promise<DashboardMetricsDto> {
    const claims = await this.claimsService.findAll();
    const claimsCount = await this.claimsService.getClaimsCount();

    const totalAmount = claims.reduce((sum, claim) => sum + claim.amount, 0);
    const averageAmount = claims.length > 0 ? totalAmount / claims.length : 0;

    const claimsByStatus = [
      { status: 'pending', count: claimsCount.pending },
      { status: 'approved', count: claimsCount.approved },
      { status: 'rejected', count: claimsCount.rejected },
      { status: 'under_review', count: claimsCount.underReview },
    ];

    return {
      totalClaims: claimsCount.total,
      pendingClaims: claimsCount.pending,
      approvedClaims: claimsCount.approved,
      rejectedClaims: claimsCount.rejected,
      underReviewClaims: claimsCount.underReview,
      claimsByStatus,
      totalAmount,
      averageAmount: Math.round(averageAmount * 100) / 100,
    };
  }
}
