import { ConfirmationModal } from '../components/confirmation-modal.ts';
import { OfferList } from '../components/offer-list.ts';
import { AppPage } from './app-page.ts';

export class MarketplacePage extends AppPage {
  static readonly path = '/marketplace.html';

  readonly balance = this.page.locator('#userBalance');
  readonly offers = new OfferList(this.page.locator('#browse'));
  readonly confirmation = new ConfirmationModal(this.page.getByTestId('confirmation-modal'));
}
