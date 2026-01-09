// UMAI Subscriber Service
import { supabase } from '@/database/supabase';
import { logger } from '@/server';
import type {
  Subscriber,
  AddSubscriberInput,
  UpdateSubscriberInput,
  UmaiSubscriberRow
} from '@/types/umai-types';

class UmaiSubscriberService {
  // Add a new subscriber
  async addSubscriber(input: AddSubscriberInput): Promise<Subscriber | null> {
    try {
      // Validate that at least one contact method is provided
      // EXCEPTION: If method is 'telegram', we allow it without chat ID initially (will be linked via bot)
      if (input.notificationMethod !== 'telegram' && !input.email && !input.phone && !input.telegramChatId) {
        logger.error('At least one contact method (email or phone) is required for non-Telegram methods');
        return null;
      }

      // If method is 'telegram' and no chat ID provided, generate a pending ID
      // This is to satisfy the DB constraint "check_contact_method" which requires at least one field not null
      let telegramChatId = input.telegramChatId;
      if (input.notificationMethod === 'telegram' && !telegramChatId) {
        telegramChatId = `pending_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
      }

      const { data, error } = await supabase
        .from('umai_subscribers')
        .insert({
          name: input.name,
          email: input.email || null,
          phone: input.phone || null,
          telegram_chat_id: telegramChatId || null,
          notification_method: input.notificationMethod,
          is_active: true,
          party_size: input.partySize || 4,
          preferred_sessions: input.preferredSessions || []
        })
        .select()
        .single();

      if (error) {
        logger.error(`Error adding subscriber: ${JSON.stringify(error)}`);
        return null;
      }

      logger.info(`Subscriber added: ${data.name} (ID: ${data.id})`);
      return this.mapRowToSubscriber(data);
    } catch (error) {
      logger.error(`Error in addSubscriber: ${error instanceof Error ? error.message : JSON.stringify(error)}`);
      return null;
    }
  }

  // Get subscriber by ID
  async getSubscriberById(id: number): Promise<Subscriber | null> {
    try {
      const { data, error } = await supabase
        .from('umai_subscribers')
        .select('*')
        .eq('id', id)
        .single();

      if (error) {
        logger.error('Error fetching subscriber:', error);
        return null;
      }

      return this.mapRowToSubscriber(data);
    } catch (error) {
      logger.error('Error in getSubscriberById:', error);
      return null;
    }
  }

  // Get all active subscribers
  async getActiveSubscribers(): Promise<Subscriber[]> {
    try {
      const { data, error } = await supabase
        .from('umai_subscribers')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (error) {
        logger.error('Error fetching active subscribers:', error);
        return [];
      }

      return (data || []).map(row => this.mapRowToSubscriber(row));
    } catch (error) {
      logger.error('Error in getActiveSubscribers:', error);
      return [];
    }
  }

  // Get all subscribers (including inactive)
  async getAllSubscribers(): Promise<Subscriber[]> {
    try {
      const { data, error } = await supabase
        .from('umai_subscribers')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        logger.error('Error fetching all subscribers:', error);
        return [];
      }

      return (data || []).map(row => this.mapRowToSubscriber(row));
    } catch (error) {
      logger.error('Error in getAllSubscribers:', error);
      return [];
    }
  }

  // Get subscribers by party size
  async getSubscribersByPartySize(partySize: number): Promise<Subscriber[]> {
    try {
      const { data, error } = await supabase
        .from('umai_subscribers')
        .select('*')
        .eq('is_active', true)
        .eq('party_size', partySize)
        .order('created_at', { ascending: false });

      if (error) {
        logger.error('Error fetching subscribers by party size:', error);
        return [];
      }

      return (data || []).map(row => this.mapRowToSubscriber(row));
    } catch (error) {
      logger.error('Error in getSubscribersByPartySize:', error);
      return [];
    }
  }

  // Update subscriber
  async updateSubscriber(id: number, input: UpdateSubscriberInput): Promise<Subscriber | null> {
    try {
      const updateData: any = {};

      if (input.name !== undefined) updateData.name = input.name;
      if (input.email !== undefined) updateData.email = input.email || null;
      if (input.phone !== undefined) updateData.phone = input.phone || null;
      if (input.telegramChatId !== undefined) updateData.telegram_chat_id = input.telegramChatId || null;
      if (input.notificationMethod !== undefined) updateData.notification_method = input.notificationMethod;
      if (input.isActive !== undefined) updateData.is_active = input.isActive;
      if (input.partySize !== undefined) updateData.party_size = input.partySize;
      if (input.preferredSessions !== undefined) updateData.preferred_sessions = input.preferredSessions;

      const { data, error } = await supabase
        .from('umai_subscribers')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        logger.error('Error updating subscriber:', error);
        return null;
      }

      logger.info(`Subscriber updated: ${data.name} (ID: ${data.id})`);
      return this.mapRowToSubscriber(data);
    } catch (error) {
      logger.error('Error in updateSubscriber:', error);
      return null;
    }
  }

  // Deactivate subscriber (soft delete)
  async removeSubscriber(id: number): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('umai_subscribers')
        .update({ is_active: false })
        .eq('id', id);

      if (error) {
        logger.error('Error deactivating subscriber:', error);
        return false;
      }

      logger.info(`Subscriber deactivated: ID ${id}`);
      return true;
    } catch (error) {
      logger.error('Error in removeSubscriber:', error);
      return false;
    }
  }

  // Permanently delete subscriber
  async deleteSubscriber(id: number): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('umai_subscribers')
        .delete()
        .eq('id', id);

      if (error) {
        logger.error('Error deleting subscriber:', error);
        return false;
      }

      logger.info(`Subscriber permanently deleted: ID ${id}`);
      return true;
    } catch (error) {
      logger.error('Error in deleteSubscriber:', error);
      return false;
    }
  }

  // Get subscriber count
  async getSubscriberCount(): Promise<{ total: number; active: number }> {
    try {
      const { data: allData, error: allError } = await supabase
        .from('umai_subscribers')
        .select('id', { count: 'exact', head: true });

      const { data: activeData, error: activeError } = await supabase
        .from('umai_subscribers')
        .select('id', { count: 'exact', head: true })
        .eq('is_active', true);

      if (allError || activeError) {
        logger.error('Error fetching subscriber counts');
        return { total: 0, active: 0 };
      }

      return {
        total: (allData as any)?.count || 0,
        active: (activeData as any)?.count || 0
      };
    } catch (error) {
      logger.error('Error in getSubscriberCount:', error);
      return { total: 0, active: 0 };
    }
  }

  // Map database row to Subscriber type
  private mapRowToSubscriber(row: UmaiSubscriberRow): Subscriber {
    return {
      id: row.id,
      name: row.name,
      email: row.email || undefined,
      phone: row.phone || undefined,
      telegramChatId: row.telegram_chat_id || undefined,
      notificationMethod: row.notification_method as 'email' | 'sms' | 'telegram',
      isActive: row.is_active,
      partySize: row.party_size,
      preferredSessions: row.preferred_sessions || [],
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at)
    };
  }
}

export const umaiSubscriberService = new UmaiSubscriberService();
