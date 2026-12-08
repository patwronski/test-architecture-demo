import { test } from '@playwright/test';
import { buildAnimal, buildOffer } from './factories.ts';
import type { TestUser } from './users.ts';

export function listAnimalForSale(seller: TestUser, price: number) {
  return test.step(
    `list an animal for ${price} ROL`,
    async () => {
      const animal = await seller.api.animals.add(buildAnimal()).data();
      const offer = await seller.api.marketplace
        .createOffer(buildOffer({ itemType: 'animal', itemId: animal.id, price }))
        .data();
      return { animal, offer };
    },
    { box: true },
  );
}
