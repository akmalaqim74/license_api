// src/schedulers/analytics-scheduler.ts - Optimized for new approach
import cron from 'node-cron';
// TODO: Uncomment when analytics repository is created
// import { analyticsRepository } from '@/api/analytic/analytic_Repository';
import { logger } from '@/server';

export function startAnalyticsScheduler() {
    // TODO: Uncomment when analytics repository is created
    /*
    // Run at the beginning of every hour (minute 0)
    cron.schedule('0 * * * *', async () => {
        try {
            // Get the current date in YYYY-MM-DD format
            const now = new Date();
            const currentDateStr = now.toISOString().split('T')[0];

            logger.info(`Running hourly aggregation for date: ${currentDateStr}`);
            const result = await analyticsRepository.runAggregationProcess({
                singleDate: currentDateStr
            });

            if (result.processedInteractionCount > 0) {
                logger.info(`Hourly aggregation completed: Processed ${result.processedInteractionCount} interactions, updated ${result.updatedSummaryDocs} summaries affecting ${result.uniqueSummaryDocsAffected} unique summary documents`);
            } else {
                logger.info(`Hourly aggregation skipped: No new interactions found since last processing`);
            }
        } catch (error) {
            logger.error('Error in scheduled hourly aggregation:', error);
        }
    });
    */

    logger.info('Analytics hourly scheduler started (currently disabled)');
}

// Admin function to trigger full reprocessing of a date range
export async function triggerFullReprocessing(startDate: string, endDate: string) {
    // TODO: Uncomment when analytics repository is created
    /*
    try {
        logger.info(`Starting full reprocessing for date range: ${startDate} to ${endDate}`);

        const result = await analyticsRepository.runAggregationProcess({
            startDate: startDate,
            endDate: endDate,
            overwrite: true // This will reset counts for the date range
        });

        logger.info(`Full reprocessing completed: Processed ${result.processedInteractionCount} interactions, updated ${result.updatedSummaryDocs} summaries`);

        return result;
    } catch (error) {
        logger.error('Error during full reprocessing:', error);
        throw error;
    }
    */

    logger.info(`Full reprocessing requested for ${startDate} to ${endDate} (currently disabled)`);
    return { processedInteractionCount: 0, updatedSummaryDocs: 0 };
}