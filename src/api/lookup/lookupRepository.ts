import { supabase } from "@/database/supabase";
import type { Status, MenuCategory } from "@/api/lookup/lookupModel";
import { logger } from "@/server";

export class LookupRepository {
  private readonly statusTableName = "lt_status";
  private readonly menuCategoryTableName = "lt_menu_category";

  /**
   * Convert snake_case database fields to camelCase TypeScript objects for Status
   */
  private mapToStatus(data: any): Status {
    return {
      id: data.id,
      category: data.category,
      code: data.code,
      name: data.name,
      description: data.description,
      sortOrder: data.sort_order,
      isActive: data.is_active,
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.updated_at),
    };
  }

  /**
   * Convert snake_case database fields to camelCase TypeScript objects for MenuCategory
   */
  private mapToMenuCategory(data: any): MenuCategory {
    return {
      id: data.id,
      name: data.name,
      slug: data.slug,
      description: data.description,
      imageUrl: data.image_url,
      sortOrder: data.sort_order,
      isActive: data.is_active,
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.updated_at),
      isDeleted: data.is_deleted || false,
    };
  }

  // Status repository methods
  /**
   * Get all statuses with optional filtering
   */
  async getStatuses(criteria?: {
    category?: string;
    isActive?: boolean;
  }): Promise<Status[]> {
    try {
      let query = supabase
        .from(this.statusTableName)
        .select('*');

      if (criteria?.category) {
        query = query.eq('category', criteria.category);
      }

      if (criteria?.isActive !== undefined) {
        query = query.eq('is_active', criteria.isActive);
      }

      query = query.order('sort_order', { ascending: true })
                   .order('name', { ascending: true });

      const { data, error } = await query;

      if (error) {
        logger.error(`Error fetching statuses: ${error.message}`);
        throw new Error(`Failed to fetch statuses: ${error.message}`);
      }

      return (data || []).map(item => this.mapToStatus(item));
    } catch (error) {
      logger.error(`Error getting statuses: ${error}`);
      throw error;
    }
  }

  /**
   * Get status by ID
   */
  async getStatusById(id: number): Promise<Status | null> {
    try {
      const { data, error } = await supabase
        .from(this.statusTableName)
        .select('*')
        .eq('id', id)
        .single();

      if (error || !data) {
        return null;
      }

      return this.mapToStatus(data);
    } catch (error) {
      logger.error(`Error getting status by ID ${id}: ${error}`);
      throw error;
    }
  }

  /**
   * Get status by category and code
   */
  async getStatusByCode(category: string, code: string): Promise<Status | null> {
    try {
      const { data, error } = await supabase
        .from(this.statusTableName)
        .select('*')
        .eq('category', category)
        .eq('code', code)
        .single();

      if (error || !data) {
        return null;
      }

      return this.mapToStatus(data);
    } catch (error) {
      logger.error(`Error getting status by code ${category}:${code}: ${error}`);
      throw error;
    }
  }

  /**
   * Create new status
   */
  async createStatus(statusData: {
    category: string;
    code: string;
    name: string;
    description?: string | null;
    sortOrder?: number;
    isActive?: boolean;
  }): Promise<number> {
    try {
      const { data, error } = await supabase
        .from(this.statusTableName)
        .insert({
          category: statusData.category,
          code: statusData.code,
          name: statusData.name,
          description: statusData.description,
          sort_order: statusData.sortOrder || 0,
          is_active: statusData.isActive !== false,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .select('id')
        .single();

      if (error) {
        logger.error(`Error creating status: ${error.message}`);
        throw new Error(`Failed to create status: ${error.message}`);
      }

      return data.id;
    } catch (error) {
      logger.error(`Error creating status: ${error}`);
      throw error;
    }
  }

  /**
   * Update status
   */
  async updateStatus(id: number, updateData: {
    category?: string;
    code?: string;
    name?: string;
    description?: string | null;
    sortOrder?: number;
    isActive?: boolean;
  }): Promise<void> {
    try {
      const updates: any = {
        updated_at: new Date().toISOString(),
      };

      if (updateData.category !== undefined) updates.category = updateData.category;
      if (updateData.code !== undefined) updates.code = updateData.code;
      if (updateData.name !== undefined) updates.name = updateData.name;
      if (updateData.description !== undefined) updates.description = updateData.description;
      if (updateData.sortOrder !== undefined) updates.sort_order = updateData.sortOrder;
      if (updateData.isActive !== undefined) updates.is_active = updateData.isActive;

      const { error } = await supabase
        .from(this.statusTableName)
        .update(updates)
        .eq('id', id);

      if (error) {
        logger.error(`Error updating status: ${error.message}`);
        throw new Error(`Failed to update status: ${error.message}`);
      }
    } catch (error) {
      logger.error(`Error updating status ${id}: ${error}`);
      throw error;
    }
  }

  /**
   * Delete status
   */
  async deleteStatus(id: number): Promise<void> {
    try {
      const { error } = await supabase
        .from(this.statusTableName)
        .delete()
        .eq('id', id);

      if (error) {
        logger.error(`Error deleting status: ${error.message}`);
        throw new Error(`Failed to delete status: ${error.message}`);
      }
    } catch (error) {
      logger.error(`Error deleting status ${id}: ${error}`);
      throw error;
    }
  }

  // Menu Category repository methods
  /**
   * Get all menu categories with optional filtering
   */
  async getMenuCategories(criteria?: {
    isActive?: boolean;
    isDeleted?: boolean;
  }): Promise<MenuCategory[]> {
    try {
      let query = supabase
        .from(this.menuCategoryTableName)
        .select('*');

      if (criteria?.isActive !== undefined) {
        query = query.eq('is_active', criteria.isActive);
      }

      if (criteria?.isDeleted !== undefined) {
        query = query.eq('is_deleted', criteria.isDeleted);
      }

      query = query.order('sort_order', { ascending: true })
                   .order('name', { ascending: true });

      const { data, error } = await query;

      if (error) {
        logger.error(`Error fetching menu categories: ${error.message}`);
        throw new Error(`Failed to fetch menu categories: ${error.message}`);
      }

      return (data || []).map(item => this.mapToMenuCategory(item));
    } catch (error) {
      logger.error(`Error getting menu categories: ${error}`);
      throw error;
    }
  }

  /**
   * Get menu category by ID
   */
  async getMenuCategoryById(id: number): Promise<MenuCategory | null> {
    try {
      const { data, error } = await supabase
        .from(this.menuCategoryTableName)
        .select('*')
        .eq('id', id)
        .single();

      if (error || !data) {
        return null;
      }

      return this.mapToMenuCategory(data);
    } catch (error) {
      logger.error(`Error getting menu category by ID ${id}: ${error}`);
      throw error;
    }
  }

  /**
   * Get menu category by slug
   */
  async getMenuCategoryBySlug(slug: string): Promise<MenuCategory | null> {
    try {
      const { data, error } = await supabase
        .from(this.menuCategoryTableName)
        .select('*')
        .eq('slug', slug)
        .eq('is_deleted', false)
        .single();

      if (error || !data) {
        return null;
      }

      return this.mapToMenuCategory(data);
    } catch (error) {
      logger.error(`Error getting menu category by slug ${slug}: ${error}`);
      throw error;
    }
  }

  /**
   * Create new menu category
   */
  async createMenuCategory(categoryData: {
    name: string;
    slug: string;
    description?: string | null;
    imageUrl?: string | null;
    sortOrder?: number;
    isActive?: boolean;
  }): Promise<number> {
    try {
      const { data, error } = await supabase
        .from(this.menuCategoryTableName)
        .insert({
          name: categoryData.name,
          slug: categoryData.slug,
          description: categoryData.description,
          image_url: categoryData.imageUrl,
          sort_order: categoryData.sortOrder || 0,
          is_active: categoryData.isActive !== false,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          is_deleted: false,
        })
        .select('id')
        .single();

      if (error) {
        logger.error(`Error creating menu category: ${error.message}`);
        throw new Error(`Failed to create menu category: ${error.message}`);
      }

      return data.id;
    } catch (error) {
      logger.error(`Error creating menu category: ${error}`);
      throw error;
    }
  }

  /**
   * Update menu category
   */
  async updateMenuCategory(id: number, updateData: {
    name?: string;
    slug?: string;
    description?: string | null;
    imageUrl?: string | null;
    sortOrder?: number;
    isActive?: boolean;
  }): Promise<void> {
    try {
      const updates: any = {
        updated_at: new Date().toISOString(),
      };

      if (updateData.name !== undefined) updates.name = updateData.name;
      if (updateData.slug !== undefined) updates.slug = updateData.slug;
      if (updateData.description !== undefined) updates.description = updateData.description;
      if (updateData.imageUrl !== undefined) updates.image_url = updateData.imageUrl;
      if (updateData.sortOrder !== undefined) updates.sort_order = updateData.sortOrder;
      if (updateData.isActive !== undefined) updates.is_active = updateData.isActive;

      const { error } = await supabase
        .from(this.menuCategoryTableName)
        .update(updates)
        .eq('id', id);

      if (error) {
        logger.error(`Error updating menu category: ${error.message}`);
        throw new Error(`Failed to update menu category: ${error.message}`);
      }
    } catch (error) {
      logger.error(`Error updating menu category ${id}: ${error}`);
      throw error;
    }
  }

  /**
   * Soft delete menu category
   */
  async deleteMenuCategory(id: number): Promise<void> {
    try {
      const { error } = await supabase
        .from(this.menuCategoryTableName)
        .update({
          is_deleted: true,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id);

      if (error) {
        logger.error(`Error deleting menu category: ${error.message}`);
        throw new Error(`Failed to delete menu category: ${error.message}`);
      }
    } catch (error) {
      logger.error(`Error deleting menu category ${id}: ${error}`);
      throw error;
    }
  }

  /**
   * Hard delete menu category
   */
  async hardDeleteMenuCategory(id: number): Promise<void> {
    try {
      const { error } = await supabase
        .from(this.menuCategoryTableName)
        .delete()
        .eq('id', id);

      if (error) {
        logger.error(`Error hard deleting menu category: ${error.message}`);
        throw new Error(`Failed to hard delete menu category: ${error.message}`);
      }
    } catch (error) {
      logger.error(`Error hard deleting menu category ${id}: ${error}`);
      throw error;
    }
  }

  /**
   * Bulk insert statuses (for seeding)
   */
  async bulkInsertStatuses(statuses: Array<{
    category: string;
    code: string;
    name: string;
    description?: string;
    sortOrder?: number;
    isActive?: boolean;
  }>): Promise<void> {
    try {
      const statusData = statuses.map((status, index) => ({
        category: status.category,
        code: status.code,
        name: status.name,
        description: status.description || null,
        sort_order: status.sortOrder !== undefined ? status.sortOrder : index,
        is_active: status.isActive !== false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }));

      const { error } = await supabase
        .from(this.statusTableName)
        .insert(statusData);

      if (error) {
        logger.error(`Error bulk inserting statuses: ${error.message}`);
        throw new Error(`Failed to bulk insert statuses: ${error.message}`);
      }
    } catch (error) {
      logger.error(`Error bulk inserting statuses: ${error}`);
      throw error;
    }
  }

  /**
   * Check if status exists by category and code
   */
  async statusExists(category: string, code: string): Promise<boolean> {
    try {
      const { count, error } = await supabase
        .from(this.statusTableName)
        .select('*', { count: 'exact', head: true })
        .eq('category', category)
        .eq('code', code);

      if (error) {
        logger.error(`Error checking status existence: ${error.message}`);
        throw new Error(`Failed to check status existence: ${error.message}`);
      }

      return (count || 0) > 0;
    } catch (error) {
      logger.error(`Error checking status existence: ${error}`);
      throw error;
    }
  }

  /**
   * Check if menu category slug exists
   */
  async menuCategorySlugExists(slug: string, excludeId?: number): Promise<boolean> {
    try {
      let query = supabase
        .from(this.menuCategoryTableName)
        .select('*', { count: 'exact', head: true })
        .eq('slug', slug)
        .eq('is_deleted', false);

      if (excludeId) {
        query = query.neq('id', excludeId);
      }

      const { count, error } = await query;

      if (error) {
        logger.error(`Error checking menu category slug existence: ${error.message}`);
        throw new Error(`Failed to check menu category slug existence: ${error.message}`);
      }

      return (count || 0) > 0;
    } catch (error) {
      logger.error(`Error checking menu category slug existence: ${error}`);
      throw error;
    }
  }
}

export const lookupRepository = new LookupRepository();