import { z } from 'zod';

export const animal = z.object({
  id: z.number().int(),
  userId: z.number().int(),
  type: z.string(),
  amount: z.number().int().positive(),
  createdAt: z.iso.datetime(),
});

export const offer = z.object({
  id: z.number().int(),
  sellerId: z.number().int(),
  itemType: z.enum(['animal', 'field']),
  itemId: z.number().int(),
  price: z.number().positive(),
  description: z.string(),
  status: z.enum(['active', 'sold', 'cancelled']),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
  details: z.object({ type: z.string().optional(), amount: z.number().optional() }).optional(),
  sellerLabel: z.string().optional(),
});

export const purchase = z.object({
  id: z.number().int(),
  offerId: z.number().int(),
  sellerId: z.number().int(),
  buyerId: z.number().int(),
  itemType: z.enum(['animal', 'field']),
  itemId: z.number().int(),
  price: z.number().positive(),
  status: z.literal('completed'),
  createdAt: z.iso.datetime(),
});

export const offerResponse = z.object({ offer }).transform((body) => body.offer);
export const offersResponse = z.object({ offers: z.array(offer) }).transform((body) => body.offers);
export const purchaseResponse = z.object({ transaction: purchase }).transform((body) => body.transaction);

export type Animal = z.infer<typeof animal>;
export type Offer = z.infer<typeof offer>;
