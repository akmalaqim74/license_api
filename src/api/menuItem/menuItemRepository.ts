import { supabase } from "@/database/supabase";
import { MenuItem, BranchMenuItem } from "@/api/menuItem/menuItemModel";
import { logger } from "@/server";

export class MenuItemRepository {
    private readonly tableName = "dt_menu_item";
    private readonly branchMenuItemTableName = "dt_branch_menu_item";

    /**
     * Find a menu item by GUID
     */
    async findById(guid: string): Promise<MenuItem | null> {
        try {
            const { data, error } = await supabase
                .from(this.tableName)
                .select(`
                    *,
                    lt_menu_category!inner(id, name, slug)
                `)
                .eq('guid', guid)
                .eq('is_deleted', false)
                .single();

            if (error) {
                if (error.code === 'PGRST116') {
                    return null; // Not found
                }
                throw error;
            }

            return this.mapToMenuItem(data);
        } catch (error) {
            logger.error(`Error finding menu item by ID ${guid}:`, error);
            throw error;
        }
    }

    /**
     * Find all menu items
     */
    async findAll(limit?: number, offset?: number): Promise<MenuItem[]> {
        try {
            let query = supabase
                .from(this.tableName)
                .select(`
                    *,
                    lt_menu_category!inner(id, name, slug)
                `)
                .eq('is_deleted', false)
                .order('sort_order', { ascending: true });

            if (limit) {
                query = query.limit(limit);
            }

            if (offset) {
                query = query.range(offset, offset + (limit || 50) - 1);
            }

            const { data, error } = await query;

            if (error) {
                throw error;
            }

            return data?.map(this.mapToMenuItem) || [];
        } catch (error) {
            logger.error("Error finding all menu items:", error);
            throw error;
        }
    }

    /**
     * Find menu items by branch with availability and pricing
     */
    async findByBranch(branchGuid: string, criteria?: {
        categoryId?: number;
        search?: string;
        isPopular?: boolean;
        isNew?: boolean;
        dietaryTags?: string[];
        maxPrice?: number;
        minPrice?: number;
        spiceLevel?: number;
        availableOnly?: boolean;
        sortBy?: string;
        sortOrder?: 'asc' | 'desc';
        limit?: number;
        offset?: number;
    }): Promise<MenuItem[]> {
        try {
            let query = supabase
                .from(this.branchMenuItemTableName)
                .select(`
                    *,
                    dt_menu_item!inner(
                        *,
                        lt_menu_category!inner(id, name, slug)
                    )
                `)
                .eq('branch_guid', branchGuid)
                .eq('is_deleted', false)
                .eq('dt_menu_item.is_deleted', false);

            // Apply filters
            if (criteria?.availableOnly) {
                query = query.eq('is_available', true);
                query = query.eq('dt_menu_item.is_available', true);
            }

            if (criteria?.categoryId) {
                query = query.eq('dt_menu_item.menu_category_id', criteria.categoryId);
            }

            if (criteria?.isPopular) {
                query = query.eq('dt_menu_item.is_popular', criteria.isPopular);
            }

            if (criteria?.isNew) {
                query = query.eq('dt_menu_item.is_new', criteria.isNew);
            }

            if (criteria?.spiceLevel !== undefined) {
                query = query.eq('dt_menu_item.spice_level', criteria.spiceLevel);
            }

            // Handle sorting
            const sortBy = criteria?.sortBy || 'sort_order';
            const sortOrder = criteria?.sortOrder === 'desc';
            
            if (sortBy === 'name') {
                query = query.order('dt_menu_item.name', { ascending: !sortOrder });
            } else if (sortBy === 'price') {
                query = query.order('dt_menu_item.price', { ascending: !sortOrder });
            } else {
                query = query.order('dt_menu_item.sort_order', { ascending: !sortOrder });
            }

            if (criteria?.limit) {
                query = query.limit(criteria.limit);
            }

            if (criteria?.offset) {
                query = query.range(criteria.offset, criteria.offset + (criteria.limit || 50) - 1);
            }

            const { data, error } = await query;

            if (error) {
                throw error;
            }

            let menuItems = data?.map(item => this.mapBranchMenuItemToMenuItem(item)) || [];

            // Apply additional filters that need to be done in code
            if (criteria?.search) {
                const searchTerm = criteria.search.toLowerCase();
                menuItems = menuItems.filter(item =>
                    item.name.toLowerCase().includes(searchTerm) ||
                    item.description?.toLowerCase().includes(searchTerm) ||
                    item.ingredients.some(ing => ing.toLowerCase().includes(searchTerm))
                );
            }

            if (criteria?.dietaryTags && criteria.dietaryTags.length > 0) {
                menuItems = menuItems.filter(item =>
                    criteria.dietaryTags!.some(tag => item.dietaryTags.includes(tag))
                );
            }

            if (criteria?.minPrice !== undefined) {
                menuItems = menuItems.filter(item => item.price >= criteria.minPrice!);
            }

            if (criteria?.maxPrice !== undefined) {
                menuItems = menuItems.filter(item => item.price <= criteria.maxPrice!);
            }

            return menuItems;
        } catch (error) {
            logger.error(`Error finding menu items for branch ${branchGuid}:`, error);
            throw error;
        }
    }

    /**
     * Create a new menu item
     */
    async create(menuItemData: Omit<MenuItem, "guid" | "createdAt" | "updatedAt" | "isDeleted">): Promise<string> {
        try {
            const menuItemToCreate = {
                menu_category_id: menuItemData.menuCategoryId,
                name: menuItemData.name,
                slug: menuItemData.slug,
                description: menuItemData.description,
                ingredients: menuItemData.ingredients,
                allergens: menuItemData.allergens,
                price: menuItemData.price,
                cost_price: menuItemData.costPrice,
                images: menuItemData.images,
                is_available: menuItemData.isAvailable ?? true,
                is_popular: menuItemData.isPopular ?? false,
                is_new: menuItemData.isNew ?? false,
                preparation_time: menuItemData.preparationTime ?? 15,
                calories: menuItemData.calories,
                spice_level: menuItemData.spiceLevel ?? 0,
                dietary_tags: menuItemData.dietaryTags,
                customization_data: menuItemData.customizationData,
                sort_order: menuItemData.sortOrder ?? 0,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
                is_deleted: false,
            };

            const { data, error } = await supabase
                .from(this.tableName)
                .insert(menuItemToCreate)
                .select('guid')
                .single();

            if (error) {
                throw error;
            }

            return data.guid;
        } catch (error) {
            logger.error("Error creating menu item:", error);
            throw error;
        }
    }

    /**
     * Update an existing menu item
     */
    async update(guid: string, menuItemData: Partial<Omit<MenuItem, "guid" | "createdAt" | "updatedAt">>): Promise<boolean> {
        try {
            const updateData: any = {
                updated_at: new Date().toISOString(),
            };

            if (menuItemData.menuCategoryId !== undefined) updateData.menu_category_id = menuItemData.menuCategoryId;
            if (menuItemData.name !== undefined) updateData.name = menuItemData.name;
            if (menuItemData.slug !== undefined) updateData.slug = menuItemData.slug;
            if (menuItemData.description !== undefined) updateData.description = menuItemData.description;
            if (menuItemData.ingredients !== undefined) updateData.ingredients = menuItemData.ingredients;
            if (menuItemData.allergens !== undefined) updateData.allergens = menuItemData.allergens;
            if (menuItemData.price !== undefined) updateData.price = menuItemData.price;
            if (menuItemData.costPrice !== undefined) updateData.cost_price = menuItemData.costPrice;
            if (menuItemData.images !== undefined) updateData.images = menuItemData.images;
            if (menuItemData.isAvailable !== undefined) updateData.is_available = menuItemData.isAvailable;
            if (menuItemData.isPopular !== undefined) updateData.is_popular = menuItemData.isPopular;
            if (menuItemData.isNew !== undefined) updateData.is_new = menuItemData.isNew;
            if (menuItemData.preparationTime !== undefined) updateData.preparation_time = menuItemData.preparationTime;
            if (menuItemData.calories !== undefined) updateData.calories = menuItemData.calories;
            if (menuItemData.spiceLevel !== undefined) updateData.spice_level = menuItemData.spiceLevel;
            if (menuItemData.dietaryTags !== undefined) updateData.dietary_tags = menuItemData.dietaryTags;
            if (menuItemData.customizationData !== undefined) updateData.customization_data = menuItemData.customizationData;
            if (menuItemData.sortOrder !== undefined) updateData.sort_order = menuItemData.sortOrder;

            const { error } = await supabase
                .from(this.tableName)
                .update(updateData)
                .eq('guid', guid)
                .eq('is_deleted', false);

            if (error) {
                throw error;
            }

            return true;
        } catch (error) {
            logger.error(`Error updating menu item ${guid}:`, error);
            throw error;
        }
    }

    /**
     * Soft delete a menu item
     */
    async delete(guid: string): Promise<boolean> {
        try {
            const { error } = await supabase
                .from(this.tableName)
                .update({
                    is_deleted: true,
                    updated_at: new Date().toISOString(),
                })
                .eq('guid', guid);

            if (error) {
                throw error;
            }

            return true;
        } catch (error) {
            logger.error(`Error deleting menu item ${guid}:`, error);
            throw error;
        }
    }

    /**
     * Create or update branch menu item association
     */
    async createOrUpdateBranchMenuItem(
        menuItemGuid: string,
        branchGuid: string,
        data: {
            isAvailable?: boolean;
            priceOverride?: number | null;
            estimatedPrepTime?: number | null;
        }
    ): Promise<boolean> {
        try {
            const branchMenuItem = {
                menu_item_guid: menuItemGuid,
                branch_guid: branchGuid,
                is_available: data.isAvailable ?? true,
                price_override: data.priceOverride,
                estimated_prep_time: data.estimatedPrepTime,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
                is_deleted: false,
            };

            const { error } = await supabase
                .from(this.branchMenuItemTableName)
                .upsert(branchMenuItem, {
                    onConflict: 'branch_guid,menu_item_guid'
                });

            if (error) {
                throw error;
            }

            return true;
        } catch (error) {
            logger.error(`Error creating/updating branch menu item:`, error);
            throw error;
        }
    }

    /**
     * Find menu item by slug
     */
    async findBySlug(slug: string): Promise<MenuItem | null> {
        try {
            const { data, error } = await supabase
                .from(this.tableName)
                .select(`
                    *,
                    lt_menu_category!inner(id, name, slug)
                `)
                .eq('slug', slug)
                .eq('is_deleted', false)
                .single();

            if (error) {
                if (error.code === 'PGRST116') {
                    return null; // Not found
                }
                throw error;
            }

            return this.mapToMenuItem(data);
        } catch (error) {
            logger.error(`Error finding menu item by slug ${slug}:`, error);
            throw error;
        }
    }

    /**
     * Map database row to MenuItem object
     */
    private mapToMenuItem(data: any): MenuItem {
        return {
            guid: data.guid,
            menuCategoryId: data.menu_category_id,
            name: data.name,
            slug: data.slug,
            description: data.description,
            ingredients: data.ingredients || [],
            allergens: data.allergens || [],
            price: parseFloat(data.price),
            costPrice: data.cost_price ? parseFloat(data.cost_price) : null,
            images: data.images || [],
            isAvailable: data.is_available,
            isPopular: data.is_popular,
            isNew: data.is_new,
            preparationTime: data.preparation_time,
            calories: data.calories,
            spiceLevel: data.spice_level,
            dietaryTags: data.dietary_tags || [],
            customizationData: data.customization_data || [],
            sortOrder: data.sort_order,
            createdAt: new Date(data.created_at),
            updatedAt: new Date(data.updated_at),
            isDeleted: data.is_deleted,
        };
    }

    /**
     * Map branch menu item data to MenuItem object
     */
    private mapBranchMenuItemToMenuItem(data: any): MenuItem {
        const menuItem = this.mapToMenuItem(data.dt_menu_item);
        
        // Override with branch-specific data
        if (data.price_override) {
            menuItem.price = parseFloat(data.price_override);
        }
        
        if (data.estimated_prep_time) {
            menuItem.preparationTime = data.estimated_prep_time;
        }

        // Use branch availability
        menuItem.isAvailable = data.is_available && menuItem.isAvailable;

        return menuItem;
    }
}

export const menuItemRepository = new MenuItemRepository();