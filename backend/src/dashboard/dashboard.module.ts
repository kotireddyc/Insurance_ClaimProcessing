import { Module } from '@nestjs/common';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import { ClaimsModule } from '../claims/claims.module';

@Module({
  imports: [ClaimsModule],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
