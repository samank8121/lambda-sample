import { beforeEach, describe, expect, it, vi } from "vitest";
import { handler } from "./create-order";
import { getContainer } from "@/shared/container";

vi.mock("../../shared/container", () => {
  const { container } = require("tsyringe");
  return {
    getContainer: () => container,
  };
});

describe("CreateOrder Lambda", () => {
  beforeEach(() => {
    const container = getContainer();
    container.clearInstances();

    container.register("IOrderRepository", {
      useValue: {
        save: vi.fn(),
        getAll: vi.fn(),
      },
    });
  });
  it("returns 201 on success", async () => {
    const event = {
      body: JSON.stringify({
        customerId: "c123",
        total: 100,
      }),
    } as any;

    const result = (await handler(event, {} as any, {} as any)) as any;

    expect(result.statusCode).toBe(201);

    const body = JSON.parse(result.body);
    expect(body.customerId).toBe("c123");
  });
});
