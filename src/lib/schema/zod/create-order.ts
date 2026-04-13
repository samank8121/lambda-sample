import { z } from "zod";

const CreateOrderItemsSchema = z.object({  
  productId: z.string(),
  quantity: z.number().int().positive(),
  price: z.number().positive(),
});

const CreateOrderSchema = z.object({
  customerId: z.string().min(1),
  items: z.array(CreateOrderItemsSchema),
});

export default CreateOrderSchema;
