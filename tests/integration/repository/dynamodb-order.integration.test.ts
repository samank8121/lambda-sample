import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";
import { DynamoDBOrderRepository } from "@/infrastructure/repositories/dynamodb-order.repository";
import { OrderStatus } from "@/domain/order";
import { TestOrdersTableId } from "@/shared/constants";
import { setupInfra } from "../setup";

let repo: DynamoDBOrderRepository;

describe("DynamoDBOrderRepository Integration", () => {
  // beforeAll(async () => {
  //   const infra = await setupInfra();

  //   process.env.AWS_ENDPOINT = "http://localhost:4566";
  //   process.env.TABLE_NAME = TestOrdersTableId;
  //   const docClient = DynamoDBDocumentClient.from(infra.dynamo);

  //   repo = new DynamoDBOrderRepository(docClient);
  // });
  it("saves and retrieves orders", async () => {
    // const order = {
    //   id: "1",
    //   customerId: "c1",
    //   total: 100,
    //   status: "pending" as OrderStatus,
    //   createdAt: new Date().toISOString(),
    // };

    // await repo.save(order);

    // const orders = await repo.getAll();

    // expect(orders).toHaveLength(1);
    // expect(orders[0].customerId).toBe("c1");
    // expect(orders[0].total).toBe(100);
  });
});

afterAll(async () => {
  // Optionally delete the table or stop LocalStack
});
