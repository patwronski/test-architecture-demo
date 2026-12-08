import { buildAnimal, buildOffer } from '@data/factories.ts';
import { listAnimalForSale } from '@data/marketplace.ts';
import { expect, test } from '@fixtures';
import { knownBug } from '@support/known-bug.ts';

test.describe('marketplace', () => {
  test(
    'seller can list an animal for sale',
    knownBug('Creating an offer responds 200 and puts 201 into the body, the OpenAPI spec documents 201'),
    async ({ users }) => {
      const seller = await users.create();
      const animal = await seller.api.animals.add(buildAnimal()).data();

      const response = await seller.api.marketplace.createOffer(
        buildOffer({ itemType: 'animal', itemId: animal.id, price: 75 }),
      );

      expect(response.status).toBe(200);
      expect(response.data()).toMatchObject({ sellerId: seller.id, itemId: animal.id, price: 75, status: 'active' });
    },
  );

  test('buyer receives the animal and seller is paid', { tag: '@smoke' }, async ({ users }) => {
    const price = 120.5;
    const seller = await users.create();
    const buyer = await users.create({ balance: 500 });
    const { animal, offer } = await listAnimalForSale(seller, price);

    const purchase = await buyer.api.marketplace.buy(offer.id);

    expect(purchase.status).toBe(200);
    expect(purchase.data()).toMatchObject({ buyerId: buyer.id, sellerId: seller.id, price });

    await test.step('animal changes owner', async () => {
      const buyerAnimals = await buyer.api.animals.list().data();
      const sellerAnimals = await seller.api.animals.list().data();
      expect(buyerAnimals.map((a) => a.id)).toContain(animal.id);
      expect(sellerAnimals.map((a) => a.id)).not.toContain(animal.id);
    });

    await test.step('money moves between accounts', async () => {
      const buyerAccount = await buyer.api.financial.account().data();
      const sellerAccount = await seller.api.financial.account().data();
      expect(buyerAccount.balance).toBe(500 - price);
      expect(sellerAccount.balance).toBe(price);
    });

    await test.step('offer is closed', async () => {
      const [sold] = await seller.api.marketplace.myOffers().data();
      expect(sold).toMatchObject({ id: offer.id, status: 'sold' });
    });
  });

  test('purchase without enough funds changes nothing', async ({ users }) => {
    const seller = await users.create();
    const buyer = await users.create({ balance: 50 });
    const { animal, offer } = await listAnimalForSale(seller, 120.5);

    const purchase = await buyer.api.marketplace.buy(offer.id);

    expect(purchase.status).toBe(400);
    expect(purchase.error).toBe('Insufficient funds to complete purchase (no overdraft allowed)');
    expect(await buyer.api.financial.account().data()).toMatchObject({ balance: 50 });
    expect(await seller.api.animals.list().data()).toContainEqual(expect.objectContaining({ id: animal.id }));
    expect(await seller.api.marketplace.myOffers().data()).toContainEqual(
      expect.objectContaining({ id: offer.id, status: 'active' }),
    );
  });

  test('seller cannot buy their own offer', async ({ users }) => {
    const seller = await users.create({ balance: 500 });
    const { offer } = await listAnimalForSale(seller, 80);

    const purchase = await seller.api.marketplace.buy(offer.id);

    expect(purchase.status).toBe(400);
    expect(purchase.error).toBe('Cannot buy your own offer');
  });
});
