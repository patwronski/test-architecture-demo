import type { NewAnimal } from '@api/clients/animals.ts';
import type { NewUser } from '@api/clients/auth.ts';
import type { NewTransaction } from '@api/clients/financial.ts';
import type { NewOffer } from '@api/clients/marketplace.ts';
import { faker } from '@faker-js/faker';
import { uniqueEmail, uniqueId } from './unique.ts';

// Luhn-valid test number; the app validates the card but never stores it.
export const testCard = { cardNumber: '4111111111111111', cvv: '123' };

export function buildUser(overrides: Partial<NewUser> = {}): NewUser {
  return {
    email: uniqueEmail(),
    displayedName: faker.helpers.fromRegExp(/[A-Z][a-z]{3,7} [A-Z][a-z]{3,8}/),
    password: faker.internet.password({ length: 12 }),
    ...overrides,
  };
}

export function income(amount: number): NewTransaction {
  return { type: 'income', amount, description: 'Crop sale', category: 'sales', ...testCard };
}

export function expense(amount: number): NewTransaction {
  return { type: 'expense', amount, description: 'Feed delivery', category: 'feed' };
}

export function buildAnimal(overrides: Partial<NewAnimal> = {}): NewAnimal {
  return {
    type: faker.helpers.arrayElement(['cow', 'pig', 'sheep', 'goat', 'chicken', 'duck']),
    amount: faker.number.int({ min: 1, max: 20 }),
    ...overrides,
  };
}

export function buildOffer(overrides: Partial<NewOffer> & Pick<NewOffer, 'itemType' | 'itemId'>): NewOffer {
  return {
    price: faker.number.float({ min: 10, max: 300, fractionDigits: 2 }),
    description: `${faker.helpers.arrayElement(['Healthy stock', 'Raised on pasture', 'Ready for pickup'])}, lot ${uniqueId()}`,
    ...overrides,
  };
}
