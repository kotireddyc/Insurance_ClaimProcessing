import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsNumber, IsEnum, IsOptional } from 'class-validator';

export enum ClaimType {
  HEALTH = 'health',
  AUTO = 'auto',
  HOME = 'home',
  LIFE = 'life',
}

export enum ClaimStatus {
  PENDING = 'pending',
  UNDER_REVIEW = 'under_review',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

export class CreateClaimDto {
  @ApiProperty({
    description: 'Type of claim',
    enum: ClaimType,
    example: ClaimType.HEALTH,
  })
  @IsEnum(ClaimType)
  type: ClaimType;

  @ApiProperty({
    description: 'Policy number',
    example: 'POL-2024-001',
  })
  @IsString()
  @IsNotEmpty()
  policyNumber: string;

  @ApiProperty({
    description: 'Claim amount',
    example: 5000,
  })
  @IsNumber()
  amount: number;

  @ApiProperty({
    description: 'Claim description',
    example: 'Medical treatment for injury',
  })
  @IsString()
  @IsNotEmpty()
  description: string;
}

export class UpdateClaimStatusDto {
  @ApiProperty({
    description: 'New claim status',
    enum: ClaimStatus,
    example: ClaimStatus.APPROVED,
  })
  @IsEnum(ClaimStatus)
  status: ClaimStatus;

  @ApiProperty({
    description: 'Status change reason',
    example: 'All documents verified',
    required: false,
  })
  @IsOptional()
  @IsString()
  reason?: string;
}

export class ClaimResponseDto {
  @ApiProperty({
    description: 'Claim ID',
    example: 'claim-123',
  })
  id: string;

  @ApiProperty({
    description: 'Type of claim',
    enum: ClaimType,
  })
  type: ClaimType;

  @ApiProperty({
    description: 'Policy number',
  })
  policyNumber: string;

  @ApiProperty({
    description: 'Claim amount',
  })
  amount: number;

  @ApiProperty({
    description: 'Claim description',
  })
  description: string;

  @ApiProperty({
    description: 'Current status',
    enum: ClaimStatus,
  })
  status: ClaimStatus;

  @ApiProperty({
    description: 'Claim creation date',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Last update date',
  })
  updatedAt: Date;

  @ApiProperty({
    description: 'User who created the claim',
  })
  createdBy: string;

  @ApiProperty({
    description: 'Reason for the most recent status change',
    required: false,
  })
  reason?: string;
}

export class PaginatedClaimsResponseDto {
  @ApiProperty({ type: [ClaimResponseDto], description: 'Claims for the current page' })
  data: ClaimResponseDto[];

  @ApiProperty({ description: 'Total number of claims matching the filter', example: 15 })
  total: number;

  @ApiProperty({ description: 'Current page number (1-based)', example: 1 })
  page: number;

  @ApiProperty({ description: 'Number of items per page', example: 10 })
  limit: number;

  @ApiProperty({ description: 'Total number of pages', example: 2 })
  totalPages: number;
}
