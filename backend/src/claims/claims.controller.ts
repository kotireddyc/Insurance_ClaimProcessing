import { Controller, Get, Post, Put, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ClaimsService } from './claims.service';
import { CreateClaimDto, UpdateClaimStatusDto, ClaimResponseDto } from './dto/claim.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('Claims')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard)
@Controller('claims')
export class ClaimsController {
  constructor(private claimsService: ClaimsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all claims' })
  @ApiResponse({
    status: 200,
    description: 'List of all claims',
    type: [ClaimResponseDto],
  })
  async findAll(): Promise<ClaimResponseDto[]> {
    return this.claimsService.findAll();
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
