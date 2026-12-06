import { Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { SchedulerService } from './scheduler.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Scheduler')
@Controller('scheduler')
export class SchedulerController {
  constructor(private readonly schedulerService: SchedulerService) {}

  @Post('trigger-reminders')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Picu pemindaian & pengiriman email pengingat secara manual' })
  async triggerReminders() {
    return this.schedulerService.triggerReminders();
  }

  @Post('trigger-cleanup')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Picu pembersihan berkas orphan secara manual' })
  async triggerCleanup() {
    return this.schedulerService.handleDailyStorageCleanup();
  }

  @Get('status')
  @ApiOperation({ summary: 'Cek jadwal aktif cron reminder & pembersihan storage' })
  getStatus() {
    return {
      status: 'active',
      reminderSchedule: 'Hourly (0 * * * *)',
      storageCleanupSchedule: 'Daily 02:00 WIB (0 2 * * *)',
      timestamp: new Date().toISOString(),
    };
  }
}
