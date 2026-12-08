import { step } from '@support/step.ts';
import { Component } from '../component.ts';

export class OfferCard extends Component {
  readonly name = this.root.locator('.offer-name');
  readonly price = this.root.locator('.offer-price');
  readonly buyButton = this.root.getByRole('button', { name: 'Buy Now' });

  @step
  async buy() {
    await this.buyButton.click();
  }
}

// The browse list is paginated and shared by every user, so an offer is found through the page's own filter.
export class OfferList extends Component {
  readonly filter = this.root.locator('#offersFilterInput');

  @step
  async find(text: string) {
    await this.filter.fill(text);
    return new OfferCard(this.root.locator('.offer-card', { hasText: text }));
  }
}
