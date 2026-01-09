// UMAI Restaurant Slot Monitor Scheduler
import cron from 'node-cron';
import { umaiService } from '@/services/umai-service';
import { umaiNotificationService } from '@/services/umai-notification-service';
import { umaiConfig } from '@/config/umai-config';
import { logger } from '@/server';
import type { AvailableSlot, UmaiStats } from '@/types/umai-types';

class UmaiScheduler {
  private isRunning = false;
  private cronJob: cron.ScheduledTask | null = null;
  private lastCheckTime: Date | null = null;
  private nextCheckTime: Date | null = null;
  private currentMonitoredDates: string[] = [];
  private latestAvailableSlots: AvailableSlot[] = [];

  // Start the scheduler
  start(): void {
    if (this.isRunning) {
      logger.warn('UMAI scheduler is already running');
      return;
    }

    // Run every 15 seconds (*/15 * * * * *)
    const cronExpression = `*/${umaiConfig.checkIntervalSeconds} * * * * *`;

    this.cronJob = cron.schedule(cronExpression, async () => {
      // 1. Process Telegram Updates (New Subscriptions)
      await umaiNotificationService.processTelegramUpdates();

      // 2. Check for Slots
      await this.performCheck();
    });

    this.isRunning = true;
    logger.info(`UMAI scheduler started (checking every ${umaiConfig.checkIntervalSeconds} seconds)`);

    // Perform initial check immediately
    this.performCheck();
  }

  // Stop the scheduler
  stop(): void {
    if (!this.isRunning || !this.cronJob) {
      logger.warn('UMAI scheduler is not running');
      return;
    }

    this.cronJob.stop();
    this.isRunning = false;
    this.cronJob = null;
    logger.info('UMAI scheduler stopped');
  }

  // Get scheduler status
  getStatus(): UmaiStats {
    return {
      isRunning: this.isRunning,
      useMockData: umaiService.isMockDataEnabled(),
      totalChecks: 0, // Will be populated from database
      slotsFoundCount: 0, // Will be populated from database
      lastCheckTime: this.lastCheckTime,
      nextCheckTime: this.nextCheckTime,
      monitoredDates: [],
      availableSlots: this.latestAvailableSlots
    };
  }

  // Perform the smart check logic
  private async performCheck(): Promise<void> {
    const startTime = Date.now();
    this.lastCheckTime = new Date();

    // Calculate next check time
    this.nextCheckTime = new Date(this.lastCheckTime.getTime() + (umaiConfig.checkIntervalSeconds * 1000));

    try {
      logger.info('--- UMAI Check Started ---');

      // Step 1: Find closed date range (or get existing monitored dates)
      if (this.currentMonitoredDates.length === 0) {
        logger.info('Finding closed date range...');
        this.currentMonitoredDates = await umaiService.findClosedDateRange();
        logger.info(`Monitoring dates: ${this.currentMonitoredDates.join(', ')}`);
      }

      // Step 2: Check all monitored dates
      const results = await umaiService.checkMultipleDates(this.currentMonitoredDates);

      // Step 3: Collect all available slots
      const allSlots: AvailableSlot[] = [];
      for (const result of results) {
        if (result.status === 'open_has_slots') {
          allSlots.push(...result.slots);
        }
      }

      // Step 4: Update latest slots
      this.latestAvailableSlots = allSlots;

      // Step 5: Notify subscribers if slots found
      if (allSlots.length > 0) {
        logger.info(`🎉 Found ${allSlots.length} available slot(s)!`);
        await umaiNotificationService.notifyAllSubscribers(allSlots);
      } else {
        logger.info('No available slots found');
      }

      // Step 6: Log the check
      const executionTime = Date.now() - startTime;
      await umaiService.logCheck(this.currentMonitoredDates, allSlots, executionTime);

      logger.info(`--- UMAI Check Completed (${executionTime}ms) ---`);

      // Step 7: Reset monitored dates periodically (every hour) to re-scan
      if (this.shouldResetMonitoredDates()) {
        logger.info('Resetting monitored dates for fresh scan');
        this.currentMonitoredDates = [];
      }
    } catch (error) {
      logger.error(`Error in UMAI check: ${error}`);

      // Log error to database
      const executionTime = Date.now() - startTime;
      await umaiService.logCheck(
        this.currentMonitoredDates,
        [],
        executionTime,
        error instanceof Error ? error.message : 'Unknown error'
      );
    }
  }

  // Check if we should reset monitored dates (every hour)
  private shouldResetMonitoredDates(): boolean {
    if (!this.lastCheckTime) return false;

    const now = new Date();
    const hoursSinceLastCheck = (now.getTime() - this.lastCheckTime.getTime()) / (1000 * 60 * 60);

    // Reset every hour
    return hoursSinceLastCheck >= 1;
  }

  // Manual trigger for immediate check
  async triggerCheck(): Promise<void> {
    logger.info('Manual check triggered');
    await this.performCheck();
  }

  // Get current monitored dates
  getMonitoredDates(): string[] {
    return [...this.currentMonitoredDates];
  }

  // Get latest available slots
  getLatestSlots(): AvailableSlot[] {
    return [...this.latestAvailableSlots];
  }

  // Check if scheduler is running
  isSchedulerRunning(): boolean {
    return this.isRunning;
  }
}

// Create singleton instance
export const umaiScheduler = new UmaiScheduler();

// Auto-start the scheduler on import (can be disabled if needed)
export function startUmaiScheduler(): void {
  umaiScheduler.start();
}

// Export stop function
export function stopUmaiScheduler(): void {
  umaiScheduler.stop();
}
