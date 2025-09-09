import { supabase } from "@/database/supabase";
import { Order, OrderWithItems } from "@/api/order/orderModel";
import { logger } from "@/server";

export class OrderRepository {
    private readonly tableName = "dt_order";
    private readonly orderItemTableName = "dt_order_item";
    private readonly orderStatusHistoryTableName = "dt_order_status_history";

    /**
     * Find an order by GUID with items
     */
    async findById(guid: string): Promise<OrderWithItems | null> {
        try {
            // Get order details
            const { data: orderData, error: orderError } = await supabase
                .from(this.tableName)
                .select(`
                    *,
                    dt_branch!inner(name, address, phone_number),
                    dt_branch_table(table_number),
                    lt_status(name, code)
                `)
                .eq('guid', guid)
                .eq('is_deleted', false)
                .single();

            if (orderError) {
                if (orderError.code === 'PGRST116') {
                    return null; // Not found
                }
                throw orderError;
            }

            // Get order items
            const { data: itemsData, error: itemsError } = await supabase
                .from(this.orderItemTableName)
                .select(`
                    *,
                    dt_menu_item!inner(name, images, preparation_time)
                `)
                .eq('order_guid', guid)
                .eq('is_deleted', false);

            if (itemsError) {
                throw itemsError;
            }

            return this.mapToOrderWithItems(orderData, itemsData || []);
        } catch (error) {
            logger.error(`Error finding order by ID ${guid}:`, error);
            throw error;
        }
    }

    /**
     * Find orders by user
     */
    async findByUser(userGuid: string, criteria?: {
        status?: string;
        orderType?: 'pickup' | 'dine_in';
        fromDate?: Date;
        toDate?: Date;
        limit?: number;
        offset?: number;
    }): Promise<OrderWithItems[]> {
        try {
            let query = supabase
                .from(this.tableName)
                .select(`
                    *,
                    dt_branch!inner(name, address, phone_number),
                    dt_branch_table(table_number),
                    lt_status(name, code)
                `)
                .eq('user_guid', userGuid)
                .eq('is_deleted', false)
                .order('created_at', { ascending: false });

            if (criteria?.orderType) {
                query = query.eq('order_type', criteria.orderType);
            }

            if (criteria?.fromDate) {
                query = query.gte('created_at', criteria.fromDate.toISOString());
            }

            if (criteria?.toDate) {
                query = query.lte('created_at', criteria.toDate.toISOString());
            }

            if (criteria?.limit) {
                query = query.limit(criteria.limit);
            }

            if (criteria?.offset) {
                query = query.range(criteria.offset, criteria.offset + (criteria.limit || 20) - 1);
            }

            const { data: ordersData, error } = await query;

            if (error) {
                throw error;
            }

            if (!ordersData || ordersData.length === 0) {
                return [];
            }

            // Get all order items for these orders
            const orderGuids = ordersData.map(order => order.guid);
            const { data: itemsData, error: itemsError } = await supabase
                .from(this.orderItemTableName)
                .select(`
                    *,
                    dt_menu_item!inner(name, images, preparation_time)
                `)
                .in('order_guid', orderGuids)
                .eq('is_deleted', false);

            if (itemsError) {
                throw itemsError;
            }

            // Group items by order
            const itemsByOrder = (itemsData || []).reduce((acc, item) => {
                if (!acc[item.order_guid]) {
                    acc[item.order_guid] = [];
                }
                acc[item.order_guid].push(item);
                return acc;
            }, {} as Record<string, any[]>);

            return ordersData.map(orderData => 
                this.mapToOrderWithItems(orderData, itemsByOrder[orderData.guid] || [])
            );
        } catch (error) {
            logger.error(`Error finding orders for user ${userGuid}:`, error);
            throw error;
        }
    }

    /**
     * Create a new order
     */
    async create(orderData: {
        userGuid?: string | null;
        branchGuid: string;
        branchTableGuid?: string | null;
        orderType: 'pickup' | 'dine_in';
        customerName: string;
        customerPhone: string;
        customerEmail?: string | null;
        pickupTime?: Date | null;
        specialInstructions?: string | null;
        paymentMethod: string;
        items: Array<{
            menuItemGuid: string;
            quantity: number;
            unitPrice: number;
            totalPrice: number;
            customizationData?: any;
            specialInstructions?: string | null;
        }>;
    }): Promise<string> {
        try {
            // Calculate totals
            const subtotal = orderData.items.reduce((sum, item) => sum + item.totalPrice, 0);
            const taxAmount = subtotal * 0.06; // 6% tax
            const totalAmount = subtotal + taxAmount;

            // Generate order number
            const orderNumber = await this.generateOrderNumber();

            const orderToCreate = {
                order_number: orderNumber,
                user_guid: orderData.userGuid,
                branch_guid: orderData.branchGuid,
                branch_table_guid: orderData.branchTableGuid,
                order_type: orderData.orderType,
                status_id: await this.getDefaultOrderStatusId(),
                subtotal,
                tax_amount: taxAmount,
                total_amount: totalAmount,
                payment_method: orderData.paymentMethod,
                payment_status: 'pending',
                customer_name: orderData.customerName,
                customer_phone: orderData.customerPhone,
                customer_email: orderData.customerEmail,
                pickup_time: orderData.pickupTime?.toISOString(),
                special_instructions: orderData.specialInstructions,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
                is_deleted: false,
            };

            const { data: order, error: orderError } = await supabase
                .from(this.tableName)
                .insert(orderToCreate)
                .select('guid')
                .single();

            if (orderError) {
                throw orderError;
            }

            // Create order items
            const orderItems = orderData.items.map(item => ({
                order_guid: order.guid,
                menu_item_guid: item.menuItemGuid,
                menu_item_name: '', // Will be updated with actual name
                quantity: item.quantity,
                unit_price: item.unitPrice,
                total_price: item.totalPrice,
                customization_data: item.customizationData || {},
                special_instructions: item.specialInstructions,
                preparation_status: 'pending',
                created_at: new Date().toISOString(),
                is_deleted: false,
            }));

            // Get menu item names for order items
            for (const orderItem of orderItems) {
                const { data: menuItem } = await supabase
                    .from('dt_menu_item')
                    .select('name')
                    .eq('guid', orderItem.menu_item_guid)
                    .single();
                
                if (menuItem) {
                    orderItem.menu_item_name = menuItem.name;
                }
            }

            const { error: itemsError } = await supabase
                .from(this.orderItemTableName)
                .insert(orderItems);

            if (itemsError) {
                throw itemsError;
            }

            // Create initial status history entry
            await this.createStatusHistoryEntry(order.guid, await this.getDefaultOrderStatusId());

            return order.guid;
        } catch (error) {
            logger.error("Error creating order:", error);
            throw error;
        }
    }

    /**
     * Update order status
     */
    async updateStatus(guid: string, statusId: number, notes?: string): Promise<boolean> {
        try {
            const { error: updateError } = await supabase
                .from(this.tableName)
                .update({
                    status_id: statusId,
                    updated_at: new Date().toISOString(),
                })
                .eq('guid', guid);

            if (updateError) {
                throw updateError;
            }

            // Create status history entry
            await this.createStatusHistoryEntry(guid, statusId, notes);

            return true;
        } catch (error) {
            logger.error(`Error updating order status ${guid}:`, error);
            throw error;
        }
    }

    /**
     * Cancel order
     */
    async cancel(guid: string, cancellationReason: string): Promise<boolean> {
        try {
            const cancelledStatusId = await this.getCancelledStatusId();

            const { error } = await supabase
                .from(this.tableName)
                .update({
                    status_id: cancelledStatusId,
                    cancelled_at: new Date().toISOString(),
                    cancellation_reason: cancellationReason,
                    updated_at: new Date().toISOString(),
                })
                .eq('guid', guid);

            if (error) {
                throw error;
            }

            // Create status history entry
            await this.createStatusHistoryEntry(guid, cancelledStatusId, `Cancelled: ${cancellationReason}`);

            return true;
        } catch (error) {
            logger.error(`Error cancelling order ${guid}:`, error);
            throw error;
        }
    }

    /**
     * Complete order
     */
    async complete(guid: string): Promise<boolean> {
        try {
            const completedStatusId = await this.getCompletedStatusId();

            const { error } = await supabase
                .from(this.tableName)
                .update({
                    status_id: completedStatusId,
                    completed_at: new Date().toISOString(),
                    actual_ready_time: new Date().toISOString(),
                    updated_at: new Date().toISOString(),
                })
                .eq('guid', guid);

            if (error) {
                throw error;
            }

            // Create status history entry
            await this.createStatusHistoryEntry(guid, completedStatusId, 'Order completed');

            return true;
        } catch (error) {
            logger.error(`Error completing order ${guid}:`, error);
            throw error;
        }
    }

    /**
     * Search orders
     */
    async search(criteria: {
        branchGuid?: string;
        userGuid?: string;
        orderNumber?: string;
        customerPhone?: string;
        orderType?: 'pickup' | 'dine_in';
        status?: string;
        paymentStatus?: string;
        fromDate?: Date;
        toDate?: Date;
        sortBy?: string;
        sortOrder?: 'asc' | 'desc';
        limit?: number;
        offset?: number;
    }): Promise<OrderWithItems[]> {
        try {
            let query = supabase
                .from(this.tableName)
                .select(`
                    *,
                    dt_branch!inner(name, address, phone_number),
                    dt_branch_table(table_number),
                    lt_status(name, code)
                `)
                .eq('is_deleted', false);

            if (criteria.branchGuid) {
                query = query.eq('branch_guid', criteria.branchGuid);
            }

            if (criteria.userGuid) {
                query = query.eq('user_guid', criteria.userGuid);
            }

            if (criteria.orderNumber) {
                query = query.eq('order_number', criteria.orderNumber);
            }

            if (criteria.customerPhone) {
                query = query.eq('customer_phone', criteria.customerPhone);
            }

            if (criteria.orderType) {
                query = query.eq('order_type', criteria.orderType);
            }

            if (criteria.paymentStatus) {
                query = query.eq('payment_status', criteria.paymentStatus);
            }

            if (criteria.fromDate) {
                query = query.gte('created_at', criteria.fromDate.toISOString());
            }

            if (criteria.toDate) {
                query = query.lte('created_at', criteria.toDate.toISOString());
            }

            // Sorting
            const sortBy = criteria.sortBy || 'created_at';
            const ascending = criteria.sortOrder !== 'desc';
            query = query.order(sortBy, { ascending });

            if (criteria.limit) {
                query = query.limit(criteria.limit);
            }

            if (criteria.offset) {
                query = query.range(criteria.offset, criteria.offset + (criteria.limit || 20) - 1);
            }

            const { data: ordersData, error } = await query;

            if (error) {
                throw error;
            }

            if (!ordersData || ordersData.length === 0) {
                return [];
            }

            // Get all order items for these orders
            const orderGuids = ordersData.map(order => order.guid);
            const { data: itemsData, error: itemsError } = await supabase
                .from(this.orderItemTableName)
                .select(`
                    *,
                    dt_menu_item!inner(name, images, preparation_time)
                `)
                .in('order_guid', orderGuids)
                .eq('is_deleted', false);

            if (itemsError) {
                throw itemsError;
            }

            // Group items by order
            const itemsByOrder = (itemsData || []).reduce((acc, item) => {
                if (!acc[item.order_guid]) {
                    acc[item.order_guid] = [];
                }
                acc[item.order_guid].push(item);
                return acc;
            }, {} as Record<string, any[]>);

            return ordersData.map(orderData => 
                this.mapToOrderWithItems(orderData, itemsByOrder[orderData.guid] || [])
            );
        } catch (error) {
            logger.error("Error searching orders:", error);
            throw error;
        }
    }

    /**
     * Generate order number
     */
    private async generateOrderNumber(): Promise<string> {
        const today = new Date();
        const dateString = today.toISOString().slice(0, 10).replace(/-/g, '');
        
        // Get count of orders today
        const { count } = await supabase
            .from(this.tableName)
            .select('*', { count: 'exact', head: true })
            .gte('created_at', `${today.toISOString().slice(0, 10)}T00:00:00.000Z`)
            .lt('created_at', `${today.toISOString().slice(0, 10)}T23:59:59.999Z`);

        const orderCount = (count || 0) + 1;
        return `${dateString}${orderCount.toString().padStart(4, '0')}`;
    }

    /**
     * Get default order status ID (pending)
     */
    private async getDefaultOrderStatusId(): Promise<number> {
        const { data } = await supabase
            .from('lt_status')
            .select('id')
            .eq('category', 'order')
            .eq('code', 'pending')
            .single();
        
        return data?.id || 1;
    }

    /**
     * Get cancelled status ID
     */
    private async getCancelledStatusId(): Promise<number> {
        const { data } = await supabase
            .from('lt_status')
            .select('id')
            .eq('category', 'order')
            .eq('code', 'cancelled')
            .single();
        
        return data?.id || 6;
    }

    /**
     * Get completed status ID
     */
    private async getCompletedStatusId(): Promise<number> {
        const { data } = await supabase
            .from('lt_status')
            .select('id')
            .eq('category', 'order')
            .eq('code', 'completed')
            .single();
        
        return data?.id || 5;
    }

    /**
     * Create status history entry
     */
    private async createStatusHistoryEntry(orderGuid: string, statusId: number, notes?: string): Promise<void> {
        await supabase
            .from(this.orderStatusHistoryTableName)
            .insert({
                order_guid: orderGuid,
                status_id: statusId,
                notes,
                created_at: new Date().toISOString(),
            });
    }

    /**
     * Map database row to OrderWithItems object
     */
    private mapToOrderWithItems(orderData: any, itemsData: any[]): OrderWithItems {
        const order: Order = {
            guid: orderData.guid,
            orderNumber: orderData.order_number,
            userGuid: orderData.user_guid,
            branchGuid: orderData.branch_guid,
            branchTableGuid: orderData.branch_table_guid,
            orderType: orderData.order_type,
            statusId: orderData.status_id,
            subtotal: parseFloat(orderData.subtotal),
            taxAmount: parseFloat(orderData.tax_amount),
            totalAmount: parseFloat(orderData.total_amount),
            paymentMethod: orderData.payment_method,
            paymentStatus: orderData.payment_status,
            paymentId: orderData.payment_id,
            customerName: orderData.customer_name,
            customerPhone: orderData.customer_phone,
            customerEmail: orderData.customer_email,
            pickupTime: orderData.pickup_time ? new Date(orderData.pickup_time) : null,
            specialInstructions: orderData.special_instructions,
            estimatedReadyTime: orderData.estimated_ready_time ? new Date(orderData.estimated_ready_time) : null,
            actualReadyTime: orderData.actual_ready_time ? new Date(orderData.actual_ready_time) : null,
            completedAt: orderData.completed_at ? new Date(orderData.completed_at) : null,
            cancelledAt: orderData.cancelled_at ? new Date(orderData.cancelled_at) : null,
            cancellationReason: orderData.cancellation_reason,
            createdAt: new Date(orderData.created_at),
            updatedAt: new Date(orderData.updated_at),
            isDeleted: orderData.is_deleted,
        };

        const items = itemsData.map(itemData => ({
            guid: itemData.guid,
            menuItemGuid: itemData.menu_item_guid,
            quantity: itemData.quantity,
            unitPrice: parseFloat(itemData.unit_price),
            totalPrice: parseFloat(itemData.total_price),
            customizationData: itemData.customization_data,
            specialInstructions: itemData.special_instructions,
            menuItem: itemData.dt_menu_item ? {
                name: itemData.dt_menu_item.name,
                images: itemData.dt_menu_item.images || [],
                preparationTime: itemData.dt_menu_item.preparation_time,
            } : undefined,
        }));

        return {
            ...order,
            items,
        };
    }
}

export const orderRepository = new OrderRepository();