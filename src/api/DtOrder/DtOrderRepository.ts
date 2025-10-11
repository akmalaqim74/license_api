// ================== LIBRARY IMPORTS ==================
import { supabase } from "@/database/supabase";
import { logger } from "@/server";

// ================== UTILS IMPORTS ==================
import { DateUtils } from "@/common/utils/dateUtils";
import { StringsObj } from "@/common/utils/StringsObj";


// ================== SERVICE CLASS ==================
import { CacheService, CacheOptions } from "@/common/services/cacheService";
import { DtOrderDto, DtOrderDtoSchema } from "./DtOrderModel";
import { RunningNumber_Repository } from "@/api/DtRunningNoRuno/DtRunningNumberRepository";

export class DtOrderRepository {
    private readonly orderTableName = 'dt_order_odr';
    private readonly orderItemTableName = 'dt_order_item_orim';

    async findAll(): Promise<DtOrderDto[]> {
        try {
            const { data, error } = await supabase
                .from(this.orderTableName)
                .select(`
                    *,
                    branch:dt_branch!odr_branch_id(*),
                    general_status:lt_general_status_gsts!odr_gsts_status(*),
                    payment_transaction:dt_payment_transaction_pytr!odr_pytr_id(*)
                `);

            if (error) {
                logger.error(`Error getting all orders: ${error}`);
                throw error;
            }

            return (data || []).map(this.transformer);
        } catch (error) {
            logger.error(`Error getting all orders: ${error}`);
            throw error;
        }
    }

    async findById(id: string): Promise<DtOrderDto | null> {
        try {
            const { data, error } = await supabase
                .from(this.orderTableName)
                .select(`
                    *,
                    branch:dt_branch!odr_branch_id(*),
                    general_status:lt_general_status_gsts!odr_gsts_status(*),
                    payment_transaction:dt_payment_transaction_pytr!odr_pytr_id(*)
                `)
                .eq('odr_id', id)
                .single();

            if (error || !data) {
                return null;
            }

            return this.transformer(data);
        } catch (error) {
            logger.error(`Error getting order by ID ${id}: ${error}`);
            throw error;
        }
    }

    async findByStatus(statusId: string): Promise<DtOrderDto[]> {
        try {
            const { data, error } = await supabase
                .from(this.orderTableName)
                .select(`
                    *,
                    branch:dt_branch!odr_branch_id(*),
                    general_status:lt_general_status_gsts!odr_gsts_status(*),
                    payment_transaction:dt_payment_transaction_pytr!odr_pytr_id(*)
                `)
                .eq('odr_gsts_status', statusId);

            if (error) {
                logger.error(`Error getting orders by status ${statusId}: ${error}`);
                throw error;
            }

            return (data || []).map(this.transformer);
        } catch (error) {
            logger.error(`Error getting orders by status ${statusId}: ${error}`);
            throw error;
        }
    }

    async findByBranchId(branchId: string): Promise<DtOrderDto[]> {
        try {
            const { data, error } = await supabase
                .from(this.orderTableName)
                .select(`
                    *,
                    branch:dt_branch!odr_branch_id(*),
                    general_status:lt_general_status_gsts!odr_gsts_status(*),
                    payment_transaction:dt_payment_transaction_pytr!odr_pytr_id(*)
                `)
                .eq('odr_branch_id', branchId);

            if (error) {
                logger.error(`Error getting orders by branch ID ${branchId}: ${error}`);
                throw error;
            }

            return (data || []).map(this.transformer);
        } catch (error) {
            logger.error(`Error getting orders by branch ID ${branchId}: ${error}`);
            throw error;
        }
    }

    async findByUserGuid(userGuid: string): Promise<DtOrderDto[]> {
        try {
            const { data, error } = await supabase
                .from(this.orderTableName)
                .select(`
                    *,
                    branch:dt_branch!odr_branch_id(*),
                    general_status:lt_general_status_gsts!odr_gsts_status(*),
                    payment_transaction:dt_payment_transaction_pytr!odr_pytr_id(*),
                    items:dt_order_item_orim!orim_order_id(
                        *,
                        branch_menu:dt_branch_menu_brme!orim_brme_id(
                            *,
                            menu:dt_menu!brme_menu_id(*)
                        )
                    )
                `)
                .eq('odr_user_guid', userGuid)
                .order('odr_created_date', { ascending: false });

            if (error) {
                logger.error(`Error getting orders by user GUID ${userGuid}: ${error}`);
                throw error;
            }

            return (data || []).map(this.transformer);
        } catch (error) {
            logger.error(`Error getting orders by user GUID ${userGuid}: ${error}`);
            throw error;
        }
    }

    async create(orderData: any): Promise<DtOrderDto | null> {
        try {
            const { items, ...orderFields } = orderData;

            // Generate order number from running number table
            const orderNumber = await RunningNumber_Repository.getNextRunningNumber({
                entityType: 'ORDER',
                branchId: orderFields.odr_branch_id
            });
            if (!orderNumber) {
                logger.error('Failed to generate order number');
                return null;
            }
            // Insert order header with generated order number
            const { data: orderInserted, error: orderError } = await supabase
                .from(this.orderTableName)
                .insert({
                    ...orderFields,
                    odr_order_number: orderNumber
                })
                .select('odr_id')
                .single();

            if (orderError || !orderInserted) {
                logger.error(`Error creating order: ${orderError}`);
                return null;
            }

            const orderId = orderInserted.odr_id;

            // Insert order items
            if (items && items.length > 0) {
                const itemsToInsert = items.map((item: any) => ({
                    orim_order_id: orderId,
                    orim_brme_id: item.orim_brme_id,
                    orim_quantity: item.orim_quantity,
                    orim_unit_price: item.orim_unit_price,
                    orim_discount: item.orim_discount || 0,
                    orim_total_price: item.orim_total_price,
                    orim_customization: item.orim_customization,
                    orim_special_instruction: item.orim_special_instruction,
                }));

                const { error: itemsError } = await supabase
                    .from(this.orderItemTableName)
                    .insert(itemsToInsert);

                if (itemsError) {
                    logger.error(`Error creating order items: ${itemsError}`);
                    // Rollback: delete the order if items insertion fails
                    await supabase.from(this.orderTableName).delete().eq('odr_id', orderId);
                    return null;
                }
            }

            // Fetch complete order with relations
            const { data, error } = await supabase
                .from(this.orderTableName)
                .select(`
                    *,
                    branch:dt_branch!odr_branch_id(*),
                    general_status:lt_general_status_gsts!odr_gsts_status(*),
                    payment_transaction:dt_payment_transaction_pytr!odr_pytr_id(*),
                    items:dt_order_item_orim!orim_order_id(
                        *,
                        branch_menu:dt_branch_menu_brme!orim_brme_id(
                            *,
                            menu:dt_menu!brme_menu_id(*)
                        )
                    )
                `)
                .eq('odr_id', orderId)
                .single();

            if (error || !data) {
                logger.error(`Error fetching created order: ${error}`);
                return null;
            }

            return this.transformer(data);
        } catch (error) {
            logger.error(`Error creating order: ${error}`);
            throw error;
        }
    }

    async update(id: string, orderData: any): Promise<DtOrderDto | null> {
        try {
            const { data, error } = await supabase
                .from(this.orderTableName)
                .update(orderData)
                .eq('odr_id', id)
                .select(`
                    *,
                    branch:dt_branch!odr_branch_id(*),
                    general_status:lt_general_status_gsts!odr_gsts_status(*),
                    payment_transaction:dt_payment_transaction_pytr!odr_pytr_id(*)
                `)
                .single();

            if (error || !data) {
                logger.error(`Error updating order: ${error}`);
                return null;
            }

            return this.transformer(data);
        } catch (error) {
            logger.error(`Error updating order: ${error}`);
            throw error;
        }
    }

    async delete(id: string): Promise<boolean> {
        try {
            const { error } = await supabase
                .from(this.orderTableName)
                .delete()
                .eq('odr_id', id);

            if (error) {
                logger.error(`Error deleting order: ${error}`);
                return false;
            }

            return true;
        } catch (error) {
            logger.error(`Error deleting order: ${error}`);
            throw error;
        }
    }

    private transformer(data: any): DtOrderDto {
        return {
            odr_id: data.odr_id,
            odr_order_number: data.odr_order_number,
            odr_user_guid: data.odr_user_guid,
            odr_type: data.odr_type,
            odr_created_date: data.odr_created_date,
            odr_total_amount: data.odr_total_amount,
            odr_tax: data.odr_tax,
            odr_final_amount: data.odr_final_amount,
            odr_mepr_id: data.odr_mepr_id,
            odr_discount_amount: data.odr_discount_amount,
            odr_branch_id: data.odr_branch_id,
            odr_remark: data.odr_remark,
            odr_gsts_status: data.odr_gsts_status,
            odr_pytr_id: data.odr_pytr_id,
            branch: data.branch,
            general_status: data.general_status,
            payment_transaction: data.payment_transaction,
            items: data.items,
        };
    }
}



export const Order_Repository = new DtOrderRepository();