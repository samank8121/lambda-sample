import { z } from 'zod';

const CreateOrderSchema = z.object({
  customerId: z.string().min(1),
  total: z.number().positive(),
});

export default CreateOrderSchema;