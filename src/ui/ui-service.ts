import { APIRequestContext } from '@playwright/test';
import { requireEnv } from '../utils/env';

export class ShoppingApi {
  constructor(
    private readonly request: APIRequestContext,
    private readonly baseUrl: string = requireEnv('UI_URL')
  ) {}

  /**
   * Adds an item to the cart via an API call
   * @param itemId id of the item to add to the cart
   * @param quantity number of items to add, defaults to 1
   * @returns API response of the add-to-cart operation
   */
  async addItemToCartViaAPI(itemId: number, quantity = 1) {
    return this.request.get(`${this.baseUrl}/add_to_cart/${itemId}`, {
      params: { quantity },
      headers: {
        'X-Requested-With': 'XMLHttpRequest',
        Referer: `${this.baseUrl}/product_details/${itemId}`,
      },
    });
  }

  /**
   * Verifies the login credentials of a given user via the shopping API
   * @param email email of the user
   * @param password password for the user
   * @returns API response of the login verification
   */
  async verifyLogin(email: string, password: string) {
    return this.request.post(this.baseUrl + '/api/verifyLogin', {
      form: {
        email,
        password,
      },
    });
  }
}
