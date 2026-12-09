import { Page, Locator } from '@playwright/test';
import { BasePOM } from './base-cart-checkout-page';

export class CartPagePOM extends BasePOM {
  readonly proceedToCheckoutButton: Locator;
  readonly registerPopup: Locator;
  readonly registerPopupButton: Locator;

  constructor(page: Page) {
    super(page);

    this.proceedToCheckoutButton = this.page.getByText('Proceed To Checkout');
    this.registerPopup = this.page.getByText('Checkout Register / Login');
    this.registerPopupButton = this.page.getByRole('button', {
      name: 'Continue On Cart',
    });
  }
}
