// UMAI Restaurant Slot Monitor Routes
import express, { type Router, type Request, type Response } from 'express';
import { umaiScheduler } from '@/schedulers/umai-scheduler';
import { umaiService } from '@/services/umai-service';
import { umaiSubscriberService } from '@/services/umai-subscriber-service';
import { umaiNotificationService } from '@/services/umai-notification-service';
import { logger } from '@/server';
import { StatusCodes } from 'http-status-codes';

export const umaiRouter: Router = express.Router();

// ============================================
// DASHBOARD VIEWS
// ============================================

// GET /umai - Main dashboard view
umaiRouter.get('/', async (req: Request, res: Response) => {
  try {
    const status = umaiScheduler.getStatus();
    const monitoredDates = await umaiService.getMonitoredDates();
    const stats = await umaiService.getCheckStats();
    const logs = await umaiService.getRecentLogs(20);

    status.monitoredDates = monitoredDates;
    status.totalChecks = stats.totalChecks;
    status.slotsFoundCount = stats.slotsFoundCount;

    res.render('umai-dashboard', {
      status,
      logs,
      monitoredDates
    });
  } catch (error) {
    logger.error(`Error rendering dashboard: ${error}`);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).send('Error loading dashboard');
  }
});

// GET /umai/subscribe - Subscription form page
umaiRouter.get('/subscribe', (req: Request, res: Response) => {
  res.render('umai-subscribe', {
    error: null,
    success: null
  });
});

// ============================================
// API ENDPOINTS - STATUS & CONTROL
// ============================================

// GET /api/umai/status - Get JSON status
umaiRouter.get('/api/status', async (req: Request, res: Response) => {
  try {
    const status = umaiScheduler.getStatus();
    const monitoredDates = await umaiService.getMonitoredDates();
    const stats = await umaiService.getCheckStats();

    status.monitoredDates = monitoredDates;
    status.totalChecks = stats.totalChecks;
    status.slotsFoundCount = stats.slotsFoundCount;

    res.json({
      success: true,
      data: status
    });
  } catch (error) {
    logger.error(`Error getting status: ${error}`);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Error getting status'
    });
  }
});

// GET /api/umai/check-now - Manual trigger
umaiRouter.get('/api/check-now', async (req: Request, res: Response) => {
  try {
    logger.info('Manual check triggered via API');

    // Trigger check without waiting
    umaiScheduler.triggerCheck().catch(error => {
      logger.error(`Error in triggered check: ${error}`);
    });

    res.json({
      success: true,
      message: 'Check triggered successfully'
    });
  } catch (error) {
    logger.error(`Error triggering check: ${error}`);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Error triggering check'
    });
  }
});

// GET /api/umai/logs - Recent check logs from DB
umaiRouter.get('/api/logs', async (req: Request, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 100;
    const logs = await umaiService.getRecentLogs(limit);

    res.json({
      success: true,
      data: logs
    });
  } catch (error) {
    logger.error(`Error fetching logs: ${error}`);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Error fetching logs'
    });
  }
});

// GET /api/umai/monitored-dates - Current monitored dates
umaiRouter.get('/api/monitored-dates', async (req: Request, res: Response) => {
  try {
    const dates = await umaiService.getMonitoredDates();

    res.json({
      success: true,
      data: dates
    });
  } catch (error) {
    logger.error(`Error fetching monitored dates: ${error}`);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Error fetching monitored dates'
    });
  }
});

// ============================================
// API ENDPOINTS - SUBSCRIBERS
// ============================================

// POST /api/umai/subscribers - Add subscriber
umaiRouter.post('/api/subscribers', async (req: Request, res: Response) => {
  try {
    const { name, email, phone, telegramChatId, notificationMethod, partySize, preferredSessions } = req.body;

    // Validate required fields
    if (!name || !notificationMethod) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'Name and notification method are required'
      });
    }

    if (notificationMethod !== 'telegram' && !email && !phone && !telegramChatId) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'At least one contact method (email or phone) is required'
      });
    }

    const subscriber = await umaiSubscriberService.addSubscriber({
      name,
      email,
      phone,
      telegramChatId,
      notificationMethod,
      partySize: partySize ? parseInt(partySize) : 4,
      preferredSessions: preferredSessions || []
    });

    if (!subscriber) {
      return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: 'Failed to create subscriber'
      });
    }

    // Generate deep link for Telegram
    let botDeepLink = null;
    if (notificationMethod === 'telegram') {
      botDeepLink = umaiNotificationService.getBotDeepLink(subscriber.id);
    }

    res.status(StatusCodes.CREATED).json({
      success: true,
      message: 'Subscriber added successfully',
      data: {
        ...subscriber,
        botDeepLink
      }
    });
  } catch (error) {
    logger.error(`Error adding subscriber: ${error}`);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Error adding subscriber'
    });
  }
});

// GET /api/umai/subscribers - List all subscribers
umaiRouter.get('/api/subscribers', async (req: Request, res: Response) => {
  try {
    const activeOnly = req.query.active === 'true';
    const subscribers = activeOnly
      ? await umaiSubscriberService.getActiveSubscribers()
      : await umaiSubscriberService.getAllSubscribers();

    res.json({
      success: true,
      data: subscribers
    });
  } catch (error) {
    logger.error(`Error fetching subscribers: ${error}`);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Error fetching subscribers'
    });
  }
});

// GET /api/umai/subscribers/:id - Get subscriber by ID
umaiRouter.get('/api/subscribers/:id', async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const subscriber = await umaiSubscriberService.getSubscriberById(id);

    if (!subscriber) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: 'Subscriber not found'
      });
    }

    res.json({
      success: true,
      data: subscriber
    });
  } catch (error) {
    logger.error(`Error fetching subscriber: ${error}`);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Error fetching subscriber'
    });
  }
});

// PUT /api/umai/subscribers/:id - Update subscriber
umaiRouter.put('/api/subscribers/:id', async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const updates = req.body;

    const subscriber = await umaiSubscriberService.updateSubscriber(id, updates);

    if (!subscriber) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: 'Subscriber not found or update failed'
      });
    }

    res.json({
      success: true,
      message: 'Subscriber updated successfully',
      data: subscriber
    });
  } catch (error) {
    logger.error(`Error updating subscriber: ${error}`);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Error updating subscriber'
    });
  }
});

// DELETE /api/umai/subscribers/:id - Remove subscriber
umaiRouter.delete('/api/subscribers/:id', async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const success = await umaiSubscriberService.removeSubscriber(id);

    if (!success) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: 'Subscriber not found'
      });
    }

    res.json({
      success: true,
      message: 'Subscriber removed successfully'
    });
  } catch (error) {
    logger.error(`Error removing subscriber: ${error}`);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Error removing subscriber'
    });
  }
});

// ============================================
// API ENDPOINTS - MOCK & TEST
// ============================================

// GET /api/umai/toggle-mock - Toggle mock mode
umaiRouter.get('/api/toggle-mock', (req: Request, res: Response) => {
  try {
    const enabled = umaiService.toggleMockData();

    res.json({
      success: true,
      message: `Mock data mode ${enabled ? 'enabled' : 'disabled'}`,
      data: { mockDataEnabled: enabled }
    });
  } catch (error) {
    logger.error(`Error toggling mock mode: ${error}`);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Error toggling mock mode'
    });
  }
});

// GET /api/umai/test-notification/:id - Test notification for subscriber
umaiRouter.get('/api/test-notification/:id', async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const success = await umaiNotificationService.testNotification(id);

    if (!success) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: 'Subscriber not found or notification failed'
      });
    }

    res.json({
      success: true,
      message: 'Test notification sent successfully'
    });
  } catch (error) {
    logger.error(`Error sending test notification: ${error}`);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Error sending test notification'
    });
  }
});

// GET /api/umai/test-telegram - Test generic telegram notification
umaiRouter.get('/api/test-telegram', async (req: Request, res: Response) => {
  try {
    const success = await umaiNotificationService.sendTestNotification();

    if (success) {
      res.json({
        success: true,
        message: 'Telegram test message sent successfully'
      });
    } else {
      res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: 'Failed to send Telegram test message. Check logs/config.'
      });
    }
  } catch (error) {
    logger.error(`Error sending test telegram: ${error}`);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Error sending test telegram'
    });
  }
});
