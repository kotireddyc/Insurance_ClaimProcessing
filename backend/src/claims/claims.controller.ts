import { Controller, Get, Post, Put, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { ClaimsService } from './claims.service';
import { CreateClaimDto, UpdateClaimStatusDto, ClaimResponseDto, ClaimStatus, ClaimType, PaginatedClaimsResponseDto } from './dto/claim.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('Claims')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard)
@Controller('claims')
export class ClaimsController {
  constructor(private claimsService: ClaimsService) {}

  @Get()
  @ApiOperation({ summary: 'Get claims with optional filtering and pagination' })
  @ApiQuery({ name: 'status', required: false, enum: ClaimStatus, description: 'Filter by claim status' })
  @ApiQuery({ name: 'type', required: false, enum: ClaimType, description: 'Filter by claim type' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (1-based, default: 1)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page (default: all)' })
  @ApiResponse({ status: 200, description: 'Paginated list of claims', type: PaginatedClaimsResponseDto })
  async findAll(
    @Query('status') status?: ClaimStatus,
    @Query('type') type?: ClaimType,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ): Promise<PaginatedClaimsResponseDto> {
    return this.claimsService.findFiltered({
      status,
      type,
      page: page ? parseInt(page, 10) : undefined,
      limit: limit ? parseInt(limit, 10) : undefined,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get claim by ID' })
  @ApiResponse({
    status: 200,
    description: 'Claim details',
    type: ClaimResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Claim not found',
  })
  async findOne(@Param('id') id: string): Promise<ClaimResponseDto> {
    return this.claimsService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create new claim' })
  @ApiResponse({
    status: 201,
    description: 'Claim created successfully',
    type: ClaimResponseDto,
  })
  async create(
    @Body() createClaimDto: CreateClaimDto,
    @Request() req: any,
  ): Promise<ClaimResponseDto> {
    // Handle bypassed authentication for development
    const username = req.user?.username || 'admin';
    return this.claimsService.create(createClaimDto, username);
  }

  @Put(':id/status')
  @ApiOperation({ summary: 'Update claim status' })
  @ApiResponse({
    status: 200,
    description: 'Claim status updated successfully',
    type: ClaimResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Claim not found',
  })
  async updateStatus(
    @Param('id') id: string,
    @Body() updateStatusDto: UpdateClaimStatusDto,
  ): Promise<ClaimResponseDto> {
    return this.claimsService.updateStatus(id, updateStatusDto);
  }
}
