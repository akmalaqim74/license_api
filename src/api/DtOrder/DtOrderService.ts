import { ServiceResponse } from "@/common/models/serviceResponse";
import { StatusCodes } from "http-status-codes";
import { DtOrderDto } from "./DtOrderModel";
import { Order_Repository } from "./DtOrderRepository";

// ==================== UTILITY IMPORTS ====================
import { StringsObj } from "@/common/utils/StringsObj";

class DtOrderService {
    async findById(id: string): Promise<ServiceResponse<DtOrderDto | null>> {
        try {
            const order = await Order_Repository.findById(id);
            return ServiceResponse.success(
                "Order found",
                order,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error finding order",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }
}

export const Order_Service = new DtOrderService();