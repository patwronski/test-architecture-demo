import type { Http } from '../http.ts';
import { offerResponse, offersResponse, purchaseResponse } from '../schemas/farm.ts';

export type NewOffer = { itemType: 'animal' | 'field'; itemId: number; price: number; description: string };

export class MarketplaceApi {
  constructor(private readonly http: Http) {}

  offers() {
    return this.http.get('marketplace/offers', offersResponse);
  }

  myOffers() {
    return this.http.get('marketplace/my-offers', offersResponse);
  }

  createOffer(offer: NewOffer) {
    return this.http.post('marketplace/offers', offerResponse, offer);
  }

  buy(offerId: number) {
    return this.http.post('marketplace/buy', purchaseResponse, { offerId });
  }
}
