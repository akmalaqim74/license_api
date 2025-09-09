import { supabase } from "@/database/supabase";
import type { UserFavorite, UserFavoriteWithDetails } from "@/api/userFavorite/userFavoriteModel";
import { logger } from "@/server";

export class UserFavoriteRepository {
  private readonly tableName = "dt_user_favorite";
  private readonly menuItemTableName = "dt_menu_item";
  private readonly menuCategoryTableName = "lt_menu_category";

  /**
   * Convert snake_case database fields to camelCase TypeScript objects
   */
  private mapToUserFavorite(data: any): UserFavorite {
    return {
      guid: data.guid,
      userGuid: data.user_guid,
      menuItemGuid: data.menu_item_guid,
      createdAt: new Date(data.created_at),
      isDeleted: data.is_deleted || false,
    };
  }

  /**
   * Convert snake_case database fields to camelCase for user favorite with menu item details
   */
  private mapToUserFavoriteWithDetails(data: any): UserFavoriteWithDetails {
    const favorite = this.mapToUserFavorite(data);
    return {
      ...favorite,
      menuItem: data.dt_menu_item ? {
        guid: data.dt_menu_item.guid,
        name: data.dt_menu_item.name,
        slug: data.dt_menu_item.slug,
        description: data.dt_menu_item.description,
        price: data.dt_menu_item.price,
        images: data.dt_menu_item.images || [],
        isAvailable: data.dt_menu_item.is_available,
        isPopular: data.dt_menu_item.is_popular,
        isNew: data.dt_menu_item.is_new,
        preparationTime: data.dt_menu_item.preparation_time,
        calories: data.dt_menu_item.calories,
        spiceLevel: data.dt_menu_item.spice_level,
        dietaryTags: data.dt_menu_item.dietary_tags || [],
        menuCategory: data.dt_menu_item.lt_menu_category ? {
          id: data.dt_menu_item.lt_menu_category.id,
          name: data.dt_menu_item.lt_menu_category.name,
          slug: data.dt_menu_item.lt_menu_category.slug,
        } : undefined,
      } : undefined,
    };
  }

  /**
   * Add item to user favorites
   */
  async addFavorite(userGuid: string, menuItemGuid: string): Promise<string> {
    try {
      const favoriteGuid = crypto.randomUUID();

      const { error } = await supabase
        .from(this.tableName)
        .insert({
          guid: favoriteGuid,
          user_guid: userGuid,
          menu_item_guid: menuItemGuid,
          created_at: new Date().toISOString(),
          is_deleted: false,
        });

      if (error) {
        logger.error(`Error adding favorite: ${error.message}`);
        throw new Error(`Failed to add favorite: ${error.message}`);
      }

      return favoriteGuid;
    } catch (error) {
      logger.error(`Error adding favorite: ${error}`);
      throw error;
    }
  }

  /**
   * Remove item from user favorites
   */
  async removeFavorite(userGuid: string, menuItemGuid: string): Promise<void> {
    try {
      const { error } = await supabase
        .from(this.tableName)
        .update({
          is_deleted: true,
        })
        .eq('user_guid', userGuid)
        .eq('menu_item_guid', menuItemGuid)
        .eq('is_deleted', false);

      if (error) {
        logger.error(`Error removing favorite: ${error.message}`);
        throw new Error(`Failed to remove favorite: ${error.message}`);
      }
    } catch (error) {
      logger.error(`Error removing favorite: ${error}`);
      throw error;
    }
  }

  /**
   * Check if item is favorited by user
   */
  async isFavorite(userGuid: string, menuItemGuid: string): Promise<boolean> {
    try {
      const { count, error } = await supabase
        .from(this.tableName)
        .select('*', { count: 'exact', head: true })
        .eq('user_guid', userGuid)
        .eq('menu_item_guid', menuItemGuid)
        .eq('is_deleted', false);

      if (error) {
        logger.error(`Error checking favorite status: ${error.message}`);
        throw new Error(`Failed to check favorite status: ${error.message}`);
      }

      return (count || 0) > 0;
    } catch (error) {
      logger.error(`Error checking favorite status: ${error}`);
      throw error;
    }
  }

  /**
   * Get user favorite by menu item
   */
  async findFavorite(userGuid: string, menuItemGuid: string): Promise<UserFavorite | null> {
    try {
      const { data, error } = await supabase
        .from(this.tableName)
        .select('*')
        .eq('user_guid', userGuid)
        .eq('menu_item_guid', menuItemGuid)
        .eq('is_deleted', false)
        .single();

      if (error || !data) {
        return null;
      }

      return this.mapToUserFavorite(data);
    } catch (error) {
      logger.error(`Error finding favorite: ${error}`);
      throw error;
    }
  }

  /**
   * Get all user favorites with optional filters
   */
  async findUserFavorites(userGuid: string, criteria?: {
    categoryId?: number;
    branchGuid?: string;
    availableOnly?: boolean;
    includeMenuItemDetails?: boolean;
    limit?: number;
    offset?: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }): Promise<UserFavoriteWithDetails[]> {
    try {
      let selectQuery = '*';
      
      if (criteria?.includeMenuItemDetails) {
        selectQuery = `
          *,
          dt_menu_item:menu_item_guid (
            guid,
            name,
            slug,
            description,
            price,
            images,
            is_available,
            is_popular,
            is_new,
            preparation_time,
            calories,
            spice_level,
            dietary_tags,
            lt_menu_category:menu_category_id (
              id,
              name,
              slug
            )
          )
        `;
      }

      let query = supabase
        .from(this.tableName)
        .select(selectQuery)
        .eq('user_guid', userGuid)
        .eq('is_deleted', false);

      // Filter by category if specified
      if (criteria?.categoryId && criteria?.includeMenuItemDetails) {
        query = query.eq('dt_menu_item.menu_category_id', criteria.categoryId);
      }

      // Filter by availability if specified
      if (criteria?.availableOnly && criteria?.includeMenuItemDetails) {
        query = query.eq('dt_menu_item.is_available', true);
      }

      // Add sorting
      const sortBy = criteria?.sortBy || 'created_at';
      const sortOrder = criteria?.sortOrder === 'asc';
      
      if (sortBy === 'menuItemName' && criteria?.includeMenuItemDetails) {
        query = query.order('name', { ascending: sortOrder, foreignTable: 'dt_menu_item' });
      } else if (sortBy === 'price' && criteria?.includeMenuItemDetails) {
        query = query.order('price', { ascending: sortOrder, foreignTable: 'dt_menu_item' });
      } else {
        query = query.order('created_at', { ascending: sortOrder });
      }

      // Apply pagination
      if (criteria?.limit) {
        query = query.limit(criteria.limit);
      }

      if (criteria?.offset) {
        query = query.range(criteria.offset, (criteria.offset + (criteria.limit || 50)) - 1);
      }

      const { data, error } = await query;

      if (error) {
        logger.error(`Error finding user favorites: ${error.message}`);
        throw new Error(`Failed to find user favorites: ${error.message}`);
      }

      if (criteria?.includeMenuItemDetails) {
        return (data || []).map(item => this.mapToUserFavoriteWithDetails(item));
      } else {
        return (data || []).map(item => ({
          ...this.mapToUserFavorite(item),
          menuItem: undefined,
        })) as UserFavoriteWithDetails[];
      }
    } catch (error) {
      logger.error(`Error finding favorites for user ${userGuid}: ${error}`);
      throw error;
    }
  }

  /**
   * Get user favorites count
   */
  async countUserFavorites(userGuid: string): Promise<number> {
    try {
      const { count, error } = await supabase
        .from(this.tableName)
        .select('*', { count: 'exact', head: true })
        .eq('user_guid', userGuid)
        .eq('is_deleted', false);

      if (error) {
        logger.error(`Error counting user favorites: ${error.message}`);
        throw new Error(`Failed to count user favorites: ${error.message}`);
      }

      return count || 0;
    } catch (error) {
      logger.error(`Error counting favorites for user ${userGuid}: ${error}`);
      throw error;
    }
  }

  /**
   * Get most favorited items across all users
   */
  async getMostFavoritedItems(criteria?: {
    branchGuid?: string;
    categoryId?: number;
    limit?: number;
    days?: number; // Last N days
  }): Promise<{ menuItemGuid: string; favoriteCount: number; menuItem?: any }[]> {
    try {
      let query = supabase
        .from(this.tableName)
        .select(`
          menu_item_guid,
          dt_menu_item:menu_item_guid (
            guid,
            name,
            slug,
            description,
            price,
            images,
            is_available,
            is_popular,
            preparation_time,
            calories,
            spice_level
          )
        `)
        .eq('is_deleted', false);

      // Filter by date range if specified
      if (criteria?.days) {
        const dateThreshold = new Date();
        dateThreshold.setDate(dateThreshold.getDate() - criteria.days);
        query = query.gte('created_at', dateThreshold.toISOString());
      }

      const { data, error } = await query;

      if (error) {
        logger.error(`Error getting most favorited items: ${error.message}`);
        throw new Error(`Failed to get most favorited items: ${error.message}`);
      }

      if (!data) return [];

      // Group by menu item and count
      const favoritesCounts = data.reduce((acc: any, item) => {
        const guid = item.menu_item_guid;
        if (!acc[guid]) {
          acc[guid] = {
            menuItemGuid: guid,
            favoriteCount: 0,
            menuItem: item.dt_menu_item,
          };
        }
        acc[guid].favoriteCount++;
        return acc;
      }, {});

      // Convert to array and sort by count
      const sortedFavorites = Object.values(favoritesCounts)
        .sort((a: any, b: any) => b.favoriteCount - a.favoriteCount);

      // Apply limit
      if (criteria?.limit) {
        return sortedFavorites.slice(0, criteria.limit) as any[];
      }

      return sortedFavorites as any[];
    } catch (error) {
      logger.error(`Error getting most favorited items: ${error}`);
      throw error;
    }
  }

  /**
   * Bulk add/remove favorites
   */
  async bulkManageFavorites(
    userGuid: string,
    menuItemGuids: string[],
    action: 'add' | 'remove'
  ): Promise<{ processed: { menuItemGuid: string; success: boolean; error?: string }[] }> {
    try {
      const results = [];

      for (const menuItemGuid of menuItemGuids) {
        try {
          if (action === 'add') {
            // Check if already favorited
            const existing = await this.isFavorite(userGuid, menuItemGuid);
            if (!existing) {
              await this.addFavorite(userGuid, menuItemGuid);
            }
          } else {
            await this.removeFavorite(userGuid, menuItemGuid);
          }

          results.push({
            menuItemGuid,
            success: true,
          });
        } catch (error) {
          results.push({
            menuItemGuid,
            success: false,
            error: (error as Error).message,
          });
        }
      }

      return { processed: results };
    } catch (error) {
      logger.error(`Error bulk managing favorites: ${error}`);
      throw error;
    }
  }

  /**
   * Clean up deleted favorites (hard delete)
   */
  async cleanupDeletedFavorites(olderThanDays: number = 30): Promise<number> {
    try {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - olderThanDays);

      const { count, error } = await supabase
        .from(this.tableName)
        .delete()
        .eq('is_deleted', true)
        .lt('created_at', cutoffDate.toISOString())
        .select('*', { count: 'exact', head: true });

      if (error) {
        logger.error(`Error cleaning up deleted favorites: ${error.message}`);
        throw new Error(`Failed to cleanup deleted favorites: ${error.message}`);
      }

      return count || 0;
    } catch (error) {
      logger.error(`Error cleaning up deleted favorites: ${error}`);
      throw error;
    }
  }

  /**
   * Check if menu item exists (for validation)
   */
  async menuItemExists(menuItemGuid: string): Promise<boolean> {
    try {
      const { count, error } = await supabase
        .from(this.menuItemTableName)
        .select('*', { count: 'exact', head: true })
        .eq('guid', menuItemGuid)
        .eq('is_deleted', false);

      if (error) {
        logger.error(`Error checking menu item existence: ${error.message}`);
        throw new Error(`Failed to check menu item existence: ${error.message}`);
      }

      return (count || 0) > 0;
    } catch (error) {
      logger.error(`Error checking menu item existence: ${error}`);
      throw error;
    }
  }
}

export const userFavoriteRepository = new UserFavoriteRepository();