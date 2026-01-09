// UMAI Notification Service
import axios from 'axios';
import { supabase } from '@/database/supabase';
import { umaiSubscriberService } from './umai-subscriber-service';
import { logger } from '@/server';
import { umaiConfig } from '@/config/umai-config';
import type { AvailableSlot, Subscriber } from '@/types/umai-types';

class UmaiNotificationService {
  // Main method: Notify all relevant subscribers about available slots
  async notifyAllSubscribers(slots: AvailableSlot[]): Promise<void> {
    if (slots.length === 0) {
      return;
    }

    try {
      logger.info(`Notifying subscribers about ${slots.length} available slot(s)`);

      // 1. Send admin notification (Default Chat) first
      if (umaiConfig.telegram.enabled && umaiConfig.telegram.defaultChatId) {
        await this.sendTelegramMessage(
          umaiConfig.telegram.defaultChatId,
          this.formatSlotMessage(slots)
        );
      }

      // 2. Get all active subscribers
      const subscribers = await umaiSubscriberService.getActiveSubscribers();

      if (subscribers.length === 0) {
        logger.info('No active subscribers to notify');
        return;
      }

      // 3. Notify each subscriber
      for (const subscriber of subscribers) {
        await this.notifySubscriber(subscriber, slots);
      }

      logger.info(`Notification process completed for ${subscribers.length} subscriber(s)`);
    } catch (error) {
      logger.error(`Error in notifyAllSubscribers: ${error}`);
    }
  }

  // Notify a single subscriber
  private async notifySubscriber(subscriber: Subscriber, slots: AvailableSlot[]): Promise<void> {
    try {
      // Filter slots based on subscriber's preferred sessions
      const relevantSlots = this.filterSlotsByPreference(slots, subscriber.preferredSessions);

      if (relevantSlots.length === 0) {
        // subscriber isn't interested in these slots
        return;
      }

      // Check each relevant slot and send notification if not already sent
      // However, we usually send a batch notification for available slots.
      // But the requirement says "prevent duplicate notifications... Query by: subscriber_id + slot_date + slot_time".
      // If we send one message for multiple slots, we need to track each slot individually.

      const slotsToSend: AvailableSlot[] = [];

      for (const slot of relevantSlots) {
        const alreadyNotified = await this.hasAlreadyNotified(subscriber.id, slot.date, slot.time);

        if (alreadyNotified) {
          continue;
        }
        slotsToSend.push(slot);
      }

      if (slotsToSend.length === 0) {
        return;
      }

      // Send notification based on method
      let success = false;
      const message = this.formatSlotMessage(slotsToSend);

      switch (subscriber.notificationMethod) {
        case 'email':
          success = await this.sendEmailNotification(subscriber, slotsToSend);
          break;
        case 'sms':
          success = await this.sendSmsNotification(subscriber, slotsToSend);
          break;
        case 'telegram':
          if (subscriber.telegramChatId) {
            success = await this.sendTelegramMessage(subscriber.telegramChatId, message);
          }
          break;
      }

      // Log the notification for EACH slot sent
      if (success) {
        for (const slot of slotsToSend) {
          await this.logNotification(
            subscriber.id,
            slot,
            subscriber.notificationMethod,
            'sent'
          );
        }
      } else {
        // Log failure just once or for each? Probably for each to avoid re-sending immediately loop?
        // Actually if failed, we might want to retry later, so maybe not log as sent.
        // But here we log as 'failed'
        for (const slot of slotsToSend) {
          await this.logNotification(
            subscriber.id,
            slot,
            subscriber.notificationMethod,
            'failed'
          );
        }
      }

    } catch (error) {
      logger.error(`Error notifying subscriber ${subscriber.id}: ${error}`);
    }
  }

  // Format message for slots
  formatSlotMessage(slots: AvailableSlot[]): string {
    if (slots.length === 0) return '';

    let message = `🍽️ <b>UMAI SLOT AVAILABLE!</b> 🎉\n\n`;

    for (const slot of slots) {
      message += `📅 <b>${slot.date}</b>\n`;
      message += `⏰ ${slot.time}\n`;
      message += `fork ${slot.sessionName}\n`;
      message += `👥 Max guests: ${slot.guestsLimit}\n`;
      message += `🔗 <a href="${slot.bookingUrl}">BOOK NOW</a>\n\n`;
    }

    message += `⚡ Book fast before it's gone!`;
    return message;
  }

  // Send Telegram message (Generic)
  async sendTelegramMessage(chatId: string, message: string): Promise<boolean> {
    if (!umaiConfig.telegram.enabled || !umaiConfig.telegram.botToken) {
      logger.warn('Telegram is disabled or token missing');
      return false;
    }

    try {
      const url = `https://api.telegram.org/bot${umaiConfig.telegram.botToken}/sendMessage`;

      await axios.post(url, {
        chat_id: chatId,
        text: message,
        parse_mode: 'HTML',
        disable_web_page_preview: false
      });

      return true;
    } catch (error) {
      logger.error(`Error sending Telegram message to ${chatId}: ${error}`);
      return false;
    }
  }

  // Filter slots based on subscriber's preferred sessions
  private filterSlotsByPreference(slots: AvailableSlot[], preferredSessions: string[]): AvailableSlot[] {
    // If no preference, return all slots
    if (!preferredSessions || preferredSessions.length === 0) {
      return slots;
    }

    // Filter by preferred sessions
    return slots.filter(slot => preferredSessions.includes(slot.sessionName));
  }

  // Check if subscriber has already been notified about this slot
  async hasAlreadyNotified(subscriberId: number, slotDate: string, slotTime: string): Promise<boolean> {
    try {
      const { data, error } = await supabase
        .from('umai_notifications_sent')
        .select('id')
        .eq('subscriber_id', subscriberId)
        .eq('slot_date', slotDate)
        .eq('slot_time', slotTime)
        .eq('status', 'sent') // Only check successful notifications? Or failed too? Requirement says "If exists, skip sending", implies any attempt? Or successful? Usually successful.
        .limit(1);

      if (error) {
        logger.error(`Error checking notification status: ${error}`);
        return false;
      }

      return (data || []).length > 0;
    } catch (error) {
      logger.error(`Error in hasAlreadyNotified: ${error}`);
      return false;
    }
  }

  // Log notification to database
  async logNotification(
    subscriberId: number,
    slot: AvailableSlot,
    method: string,
    status: string
  ): Promise<void> {
    try {
      const { error } = await supabase
        .from('umai_notifications_sent')
        .insert({
          subscriber_id: subscriberId,
          slot_date: slot.date,
          slot_time: slot.time,
          session_name: slot.sessionName,
          sent_at: new Date().toISOString(),
          notification_method: method,
          status: status
        });

      if (error) {
        logger.error(`Error logging notification: ${error}`);
      }
    } catch (error) {
      logger.error(`Error in logNotification: ${error}`);
    }
  }

  // Send email notification (stub for now)
  private async sendEmailNotification(subscriber: Subscriber, slots: AvailableSlot[]): Promise<boolean> {
    try {
      logger.info(`[EMAIL] Would send to ${subscriber.email}:`);
      logger.info(this.formatSlotMessage(slots));
      // TODO: Implement actual email sending
      return true;
    } catch (error) {
      logger.error(`Error sending email notification: ${error}`);
      return false;
    }
  }

  // Send SMS notification (stub for now)
  private async sendSmsNotification(subscriber: Subscriber, slots: AvailableSlot[]): Promise<boolean> {
    try {
      logger.info(`[SMS] Would send to ${subscriber.phone}:`);
      logger.info(this.formatSlotMessage(slots));
      // TODO: Implement actual SMS sending
      return true;
    } catch (error) {
      logger.error(`Error sending SMS notification: ${error}`);
      return false;
    }
  }

  // Backward compatibility alias if needed, or remove if not used elsewhere
  private async sendTelegramNotification(subscriber: Subscriber, slot: AvailableSlot): Promise<boolean> {
    // This was single slot, but new design works with arrays. 
    // We can keep it or refactor. The code above uses notifySubscriber which uses sendTelegramMessage directly.
    // So this method is technically unused by the new notifySubscriber implementation, 
    // but maybe used by testNotification/legacy?
    // Let's implement it just in case using the new method
    if (!subscriber.telegramChatId) return false;
    return this.sendTelegramMessage(subscriber.telegramChatId, this.formatSlotMessage([slot]));
  }

  // Test notification for a specific subscriber
  async testNotification(subscriberId: number): Promise<boolean> {
    try {
      const subscriber = await umaiSubscriberService.getSubscriberById(subscriberId);

      if (!subscriber) {
        logger.error(`Subscriber ${subscriberId} not found`);
        return false;
      }

      // Create a test slot
      const testSlot: AvailableSlot = {
        date: '2026-01-15',
        sessionName: 'Test Session',
        time: '19:00',
        guestsLimit: 4,
        bookingUrl: 'https://reservation.umai.io/widget/rembayung?date=2026-01-15&party_size=2'
      };

      logger.info(`Sending test notification to subscriber ${subscriberId}`);

      let success = false;
      const message = this.formatSlotMessage([testSlot]);

      switch (subscriber.notificationMethod) {
        case 'email':
          success = await this.sendEmailNotification(subscriber, [testSlot]);
          break;
        case 'sms':
          success = await this.sendSmsNotification(subscriber, [testSlot]);
          break;
        case 'telegram':
          if (subscriber.telegramChatId) {
            success = await this.sendTelegramMessage(subscriber.telegramChatId, message);
          }
          break;
      }

      return success;
    } catch (error) {
      logger.error(`Error in testNotification: ${error}`);
      return false;
    }
  }

  // Public method for testing generic telegram sending
  async sendTestNotification(chatId?: string): Promise<boolean> {
    const targetChatId = chatId || umaiConfig.telegram.defaultChatId;
    if (!targetChatId) return false;

    const testSlot: AvailableSlot = {
      date: '2026-01-15',
      sessionName: 'Test Session',
      time: '19:00',
      guestsLimit: 4,
      bookingUrl: 'https://reservation.umai.io/widget/rembayung?date=2026-01-15&party_size=2'
    };

    return this.sendTelegramMessage(targetChatId, this.formatSlotMessage([testSlot]));
  }

  // Get notification history for a subscriber
  async getNotificationHistory(subscriberId: number, limit: number = 50): Promise<any[]> {
    try {
      const { data, error } = await supabase
        .from('umai_notifications_sent')
        .select('*')
        .eq('subscriber_id', subscriberId)
        .order('sent_at', { ascending: false })
        .limit(limit);

      if (error) {
        logger.error(`Error fetching notification history: ${error}`);
        return [];
      }

      return data || [];
    } catch (error) {
      logger.error(`Error in getNotificationHistory: ${error}`);
      return [];
    }
  }

  // Get all notification stats
  async getNotificationStats(): Promise<{ total: number; sent: number; failed: number }> {
    try {
      const { data, error } = await supabase
        .from('umai_notifications_sent')
        .select('status');

      if (error) {
        logger.error(`Error fetching notification stats: ${error}`);
        return { total: 0, sent: 0, failed: 0 };
      }

      const total = data?.length || 0;
      const sent = data?.filter(n => n.status === 'sent').length || 0;
      const failed = data?.filter(n => n.status === 'failed').length || 0;

      return { total, sent, failed };
    } catch (error) {
      logger.error(`Error in getNotificationStats: ${error}`);
      return { total: 0, sent: 0, failed: 0 };
    }
  }
  // Get deep link for subscriber to start bot
  getBotDeepLink(subscriberId: number): string {
    if (!umaiConfig.telegram.botUsername) return '#';
    return `https://t.me/${umaiConfig.telegram.botUsername}?start=sub_${subscriberId}`;
  }

  private lastCreateId = 0;

  // Process Telegram updates to link subscribers
  async processTelegramUpdates(): Promise<void> {
    if (!umaiConfig.telegram.enabled || !umaiConfig.telegram.botToken) return;

    try {
      // Get updates (polling) with offset to acknowledge processed messages
      const offset = this.lastCreateId + 1;
      const url = `https://api.telegram.org/bot${umaiConfig.telegram.botToken}/getUpdates?offset=${offset}`;

      const response = await axios.get(url);
      const updates = response.data.result;

      if (!updates || updates.length === 0) return;

      for (const update of updates) {
        // Track the highest update ID to use as next offset
        if (update.update_id > this.lastCreateId) {
          this.lastCreateId = update.update_id;
        }

        if (!update.message || !update.message.text) continue;

        const text = update.message.text;
        const chatId = update.message.chat.id;

        // Check for start command with parameter
        if (text.startsWith('/start sub_')) {
          const subscriberId = parseInt(text.replace('/start sub_', ''));

          if (!isNaN(subscriberId)) {
            // Found a match! Link the subscriber
            const linked = await this.linkSubscriberToTelegram(subscriberId, chatId);

            // Only send welcome message if newly linked
            if (linked) {
              await this.sendTelegramMessage(chatId, '✅ <b>Notifications Enabled!</b>\nYou will now receive alerts for available slots.');
            }
          }
        }
      }
    } catch (error) {
      // enhance logging to avoid spam
      // logger.error('Error processing telegram updates:', error);
    }
  }

  // Link subscriber to Telegram Chat ID
  // Returns true if linked, false if already linked or not found
  private async linkSubscriberToTelegram(subscriberId: number, chatId: number): Promise<boolean> {
    try {
      const subscriber = await umaiSubscriberService.getSubscriberById(subscriberId);

      if (!subscriber) {
        logger.warn(`Attempted to link unknown subscriber ${subscriberId}`);
        return false;
      }

      if (subscriber.telegramChatId === chatId.toString()) {
        return false; // Already linked
      }

      await umaiSubscriberService.updateSubscriber(subscriberId, {
        telegramChatId: chatId.toString(),
        notificationMethod: 'telegram' // Force switch to telegram if they linked it?
      });

      logger.info(`Linked subscriber ${subscriberId} (${subscriber.name}) to Telegram Chat ${chatId}`);
      return true;
    } catch (error) {
      logger.error(`Error linking subscriber ${subscriberId}: ${error}`);
      return false;
    }
  }
}

export const umaiNotificationService = new UmaiNotificationService();
