import { z } from 'zod';

export const commissionSchema = z.object({
  name: z.string().trim().min(1).max(255),
  email: z.string().trim().email().max(255),
  description: z.string().trim().min(1),
});

export type CommissionPayload = z.infer<typeof commissionSchema>;
