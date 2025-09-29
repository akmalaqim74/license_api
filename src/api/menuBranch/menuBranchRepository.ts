import type { MenuBranch } from "@/api/menuBranch/menuBranchModel";
import { supabase } from "@/database/supabase";

export class MenuBranchRepository {
  private tableName = "dt_menu_branch";

  /**
   * Create new menu-branch relationship
   */
  async create(data: Omit<MenuBranch, "guid" | "createdAt" | "updatedAt" | "isDeleted">): Promise<string> {
    const { data: result, error } = await supabase
      .from(this.tableName)
      .insert([{
        menu_item_guid: data.menuItemGuid,
        branch_guid: data.branchGuid,
        branch_price: data.branchPrice,
        is_available: data.isAvailable,
      }])
      .select("guid")
      .single();

    if (error) {
      throw new Error(`Error creating menu-branch relationship: ${error.message}`);
    }

    return result.guid;
  }

  /**
   * Find menu-branch relationship by menu item and branch
   */
  async findByMenuAndBranch(menuItemGuid: string, branchGuid: string): Promise<MenuBranch | null> {
    const { data, error } = await supabase
      .from(this.tableName)
      .select("*")
      .eq("menu_item_guid", menuItemGuid)
      .eq("branch_guid", branchGuid)
      .single();

    if (error && error.code !== "PGRST116") { // PGRST116 is "not found"
      throw new Error(`Error finding menu-branch relationship: ${error.message}`);
    }

    if (!data) return null;

    return this.mapDbToModel(data);
  }

  /**
   * Find all menu items for a branch
   */
  async findByBranch(
    branchGuid: string, 
    options: { limit?: number; offset?: number; availableOnly?: boolean }
  ): Promise<any[]> {
    let query = supabase
      .from(this.tableName)
      .select(`
        *,
        menu_item:dt_menu_item!inner(
          guid,
          name,
          slug,
          description,
          price,
          images,
          is_popular,
          is_new,
          preparation_time,
          calories,
          spice_level,
          dietary_tags,
          customization_options,
          menu_category:lt_menu_category(
            id,
            name,
            slug
          )
        )
      `)
      .eq("branch_guid", branchGuid)
      .eq("is_deleted", false);

    if (options.availableOnly) {
      query = query.eq("is_available", true);
    }

    if (options.limit) {
      query = query.limit(options.limit);
    }

    if (options.offset) {
      query = query.range(options.offset, (options.offset + (options.limit || 10)) - 1);
    }

    const { data, error } = await query;

    if (error) {
      throw new Error(`Error finding branch menu items: ${error.message}`);
    }

    return data?.map(item => ({
      ...this.mapDbToModel(item),
      menuItem: item.menu_item
    })) || [];
  }

  /**
   * Find all branches that serve a specific menu item
   */
  async findByMenuItem(menuItemGuid: string, availableOnly: boolean = true): Promise<any[]> {
    let query = supabase
      .from(this.tableName)
      .select(`
        *,
        branch:dt_branch!inner(
          guid,
          name,
          slug,
          address,
          city,
          state,
          phone_number,
          email,
          latitude,
          longitude,
          opening_hours,
          is_active
        )
      `)
      .eq("menu_item_guid", menuItemGuid)
      .eq("is_deleted", false);

    if (availableOnly) {
      query = query.eq("is_available", true);
    }

    const { data, error } = await query;

    if (error) {
      throw new Error(`Error finding menu item branches: ${error.message}`);
    }

    return data?.map(item => ({
      ...this.mapDbToModel(item),
      branch: item.branch
    })) || [];
  }

  /**
   * Update menu-branch relationship
   */
  async update(guid: string, updateData: Partial<MenuBranch>): Promise<MenuBranch> {
    const { data, error } = await supabase
      .from(this.tableName)
      .update({
        branch_price: updateData.branchPrice,
        is_available: updateData.isAvailable,
        updated_at: new Date().toISOString(),
      })
      .eq("guid", guid)
      .select("*")
      .single();

    if (error) {
      throw new Error(`Error updating menu-branch relationship: ${error.message}`);
    }

    return this.mapDbToModel(data);
  }

  /**
   * Soft delete menu-branch relationship
   */
  async softDelete(guid: string): Promise<void> {
    const { error } = await supabase
      .from(this.tableName)
      .update({
        is_deleted: true,
        updated_at: new Date().toISOString(),
      })
      .eq("guid", guid);

    if (error) {
      throw new Error(`Error deleting menu-branch relationship: ${error.message}`);
    }
  }

  /**
   * Restore soft-deleted menu-branch relationship
   */
  async restore(guid: string, data: Partial<MenuBranch>): Promise<string> {
    const { error } = await supabase
      .from(this.tableName)
      .update({
        branch_price: data.branchPrice,
        is_available: data.isAvailable ?? true,
        is_deleted: false,
        updated_at: new Date().toISOString(),
      })
      .eq("guid", guid);

    if (error) {
      throw new Error(`Error restoring menu-branch relationship: ${error.message}`);
    }

    return guid;
  }

  /**
   * Find available categories for a branch
   */
  async findCategoriesByBranch(branchGuid: string, availableOnly: boolean = true): Promise<any[]> {
    let query = supabase
      .from(this.tableName)
      .select(`
        menu_item:dt_menu_item!inner(
          menu_category_id,
          menu_category:lt_menu_category!inner(
            id,
            name,
            slug,
            description,
            image_url,
            sort_order
          )
        )
      `)
      .eq("branch_guid", branchGuid)
      .eq("is_deleted", false);

    if (availableOnly) {
      query = query.eq("is_available", true);
    }

    const { data, error } = await query;

    if (error) {
      throw new Error(`Error finding branch categories: ${error.message}`);
    }

    if (!data) return [];

    // Extract unique categories and sort by sort_order
    const categoryMap = new Map();
    data.forEach(item => {
      const category = item.menu_item.menu_category;
      if (!categoryMap.has(category.id)) {
        categoryMap.set(category.id, category);
      }
    });

    return Array.from(categoryMap.values()).sort((a, b) => a.sort_order - b.sort_order);
  }

  /**
   * Find menu items by branch and category
   */
  async findByBranchAndCategory(
    branchGuid: string,
    categoryId: number,
    options: { limit?: number; offset?: number; availableOnly?: boolean }
  ): Promise<any[]> {
    let query = supabase
      .from(this.tableName)
      .select(`
        *,
        menu_item:dt_menu_item!inner(
          guid,
          name,
          slug,
          description,
          price,
          images,
          is_popular,
          is_new,
          preparation_time,
          calories,
          spice_level,
          dietary_tags,
          customization_options,
          menu_category:lt_menu_category(
            id,
            name,
            slug
          )
        )
      `)
      .eq("branch_guid", branchGuid)
      .eq("menu_item.menu_category_id", categoryId)
      .eq("is_deleted", false);

    if (options.availableOnly) {
      query = query.eq("is_available", true);
    }

    if (options.limit) {
      query = query.limit(options.limit);
    }

    if (options.offset) {
      query = query.range(options.offset, (options.offset + (options.limit || 10)) - 1);
    }

    const { data, error } = await query;

    if (error) {
      throw new Error(`Error finding branch menu items by category: ${error.message}`);
    }

    return data?.map(item => ({
      ...this.mapDbToModel(item),
      menuItem: item.menu_item
    })) || [];
  }

  /**
   * Map database row to model
   */
  private mapDbToModel(data: any): MenuBranch {
    return {
      guid: data.guid,
      menuItemGuid: data.menu_item_guid,
      branchGuid: data.branch_guid,
      branchPrice: data.branch_price,
      isAvailable: data.is_available,
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.updated_at),
      isDeleted: data.is_deleted,
    };
  }
}

export const menuBranchRepository = new MenuBranchRepository();