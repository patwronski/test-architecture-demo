import { listAnimalForSale } from '@data/marketplace.ts';
import { expect, test } from '@fixtures';
import { MarketplacePage } from '@ui/pages/marketplace.page.ts';

test('buyer purchases an animal through the marketplace', { tag: '@smoke' }, async ({ app, users, signIn }) => {
  const price = 99.5;
  const seller = await users.create();
  const buyer = await users.create({ balance: 300 });
  const { animal, offer } = await listAnimalForSale(seller, price);
  await signIn(buyer);

  const marketplace = await app.open(MarketplacePage);
  await expect(marketplace.balance).toHaveText('300 ROL');

  const card = await marketplace.offers.find(offer.description);
  await card.buy();
  await expect(marketplace.confirmation.message).toHaveText(
    `Are you sure you want to buy "animal #${animal.id}" for ${price} ROL?`,
  );
  await marketplace.confirmation.confirm();

  await expect(app.notifications.success).toHaveText('Purchase completed successfully!');
  await expect(marketplace.balance).toHaveText('200.5 ROL');
  await expect(card.root).toBeHidden();

  await test.step('purchase is recorded by the backend', async () => {
    expect(await buyer.api.animals.list().data()).toContainEqual(expect.objectContaining({ id: animal.id }));
    expect(await seller.api.financial.account().data()).toMatchObject({ balance: price });
  });
});
