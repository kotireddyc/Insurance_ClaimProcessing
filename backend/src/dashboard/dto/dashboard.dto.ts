import { ApiProperty } from '@nestjs/swagger';

export class DashboardMetricsDto {
  @ApiProperty({
    description: 'Total number of claims',
    example: 150,
  })
  totalClaims: number;

  @ApiProperty({
    description: 'Number of pending claims',
    example: 25,
  })
  pendingClaims: number;

  @ApiProperty({
    description: 'Number of approved claims',
    example: 100,
  })
  approvedClaims: number;

  @ApiProperty({
    description: 'Number of rejected claims',
    example: 20,
  })
  rejectedClaims: number;

  @ApiProperty({
    description: 'Number of claims under review',
    example: 5,
  })
  underReviewClaims: number;

  @ApiProperty({
    description: 'Claims by status for chart data',
    example: [
      { status: 'pending', count: 25 },
      { status: 'approved', count: 100 },
      { status: 'rejected', count: 20 },
      { status: 'under_review', count: 5 },
    ],
  })
  claimsByStatus: Array<{ status: string; count: number }>;

  @ApiProperty({
    description: 'Total claim amount processed',
    example: 500000,
  })
  totalAmount: number;

  @ApiProperty({
    description: 'Average claim amount',
    example: 3333.33,
  })
  averageAmount: number;
}
