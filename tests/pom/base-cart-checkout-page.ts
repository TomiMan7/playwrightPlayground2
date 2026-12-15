import { Page, Locator } from '@playwright/test';

export abstract class BasePOM {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  /**
   * Returns the cart item with the given name
   * @param value - the accessible name of the cart item heading to look for
   * @returns locator of the cart item
   */
  getCartItem(value: string): Locator {
    return this.page.getByRole('heading', { name: value });
  }

  /**
   * Returns the quantity text for a specific cart item.
   * @param id - the product id of the cart item
   * @returns the quantity value as text
   */
  async getCartItemQuantity(id: number): Promise<string> {
    return this.page.locator(`#product-${id} .cart_quantity`).innerText();
  }
}
