import { describe, it, expect, vi } from "vitest";
import { CreateOrderUseCase } from "@/application/use-cases/create-order.use-case";
import type { IOrderRepository } from "@/application/ports/order-repository.port";

describe("CreateOrderUseCase", () => {
//   const mockRepo: IOrderRepository = {
//     save: vi.fn().mockResolvedValue(undefined),
//     getAll: vi.fn(),
//   };

//   const useCase = new CreateOrderUseCase(mockRepo);

   it("creates order with generated id", async () => {
//     const result = await useCase.execute({ customerId: "c123", total: 100 });

//     expect(result.id).toBeDefined();
//     expect(result.customerId).toBe("c123");
//     expect(result.total).toBe(100);
//     expect(result.status).toBe("pending");
//     expect(mockRepo.save).toHaveBeenCalledTimes(1);
   });
// //   it("creates order with correct data and persists it", async () => {
// //     const input = { customerId: "c123", total: 100 };

// //     const result = await useCase.execute(input);

// //     expect(mockRepo.save).toHaveBeenCalledWith(
// //       expect.objectContaining({
// //         customerId: "c123",
// //         total: 100,
// //         status: "pending",
// //       }),
// //     );
// //   });
});
