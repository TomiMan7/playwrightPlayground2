import { test, expect } from '../../src/fixtures/fixtures';
import { readFile } from 'node:fs/promises';
import { StatusCodes } from 'http-status-codes';
import { SignUpDataFactory } from '../../src/test-data/ui-sign-up-data-factory';
import { Logger } from '../../src/utils/logger';

const logger = new Logger('auth.spec');

test.describe('auth tests', () => {
  test('Test the sign up functionality, with api validation at the end', async ({ shoppingApi }) => {
    const authState = JSON.parse(await readFile('.customerAuth.json', 'utf8'));
    const email = authState.email;
    const password = authState.password;

    const verificationBody = await test.step('Verify the signed up user exists via API', async () => {
      logger.info(`Verifying login via API for user: ${email}`);
      const verificationResponse = await shoppingApi.verifyLogin(email, password);
      return await verificationResponse.json();
    });

    await test.step('Validate the API verification response', async () => {
      logger.debug('Verification response body:', verificationBody);
      expect(verificationBody.responseCode).toBe(StatusCodes.OK);
      expect(verificationBody.message).toMatch('User exists!');
    });
  });

  //still blocked as of 2026.12.5
  /*
  test('Add items to cart via API validate them on UI', async ({ request, productsPage, shoppingApi}) => {

    const itemId1 = SignUpDataFactory.createProductId(2, 3);
    const itemId2 = SignUpDataFactory.createProductId(4, 6);

    //Blocked by cloudeflare
    await shoppingApi.addItemToCartViaAPI(itemId1);
    await shoppingApi.addItemToCartViaAPI(itemId2);

    await productsPage.goToCartPage();
    //add checks if workaround is found
  });
  */

  test('Add items to cart, via ui, then validate them on the checkout page', async ({ productsPage, productInfoPage, checkoutPage, cartPage }) => {
    const itemId1 = SignUpDataFactory.createProductId(1, 3);
    const itemId2 = SignUpDataFactory.createProductId(4, 6);
    logger.info(`Using product ids: ${itemId1}, ${itemId2}`);

    const productName1 = await test.step('Add the first product to the cart', async () => {
      await productsPage.goToSpecificProductInfoPageAndCloseAdIfVisible(itemId1);
      const name = await productInfoPage.addProductToCartAndReturnItsName();
      logger.info(`Added first product to cart: ${name}`);
      return name;
    });

    const productName2 = await test.step('Add the second product to the cart', async () => {
      await productsPage.goToSpecificProductInfoPageAndCloseAdIfVisible(itemId2);
      const name = await productInfoPage.addProductToCartAndReturnItsName();
      logger.info(`Added second product to cart: ${name}`);
      return name;
    });

    await test.step('Proceed to checkout from the cart', async () => {
      logger.info('Proceeding to checkout from the cart');
      await productsPage.goToCartPage();
      await cartPage.proceedToCheckoutButton.waitFor({ state: 'visible' });
      await cartPage.proceedToCheckoutButton.click();
    });

    await test.step('Validate the products on the checkout page', async () => {
      logger.info('Validating products and quantities on the checkout page');
      await expect(checkoutPage.getCartItem(productName1)).toBeVisible();
      await expect(checkoutPage.getCartItem(productName2)).toBeVisible();
      expect(await checkoutPage.getCartItemQuantity(itemId1)).toBe('1');
      expect(await checkoutPage.getCartItemQuantity(itemId2)).toBe('1');
    });
  });
});

test.describe('unauth tests', () => {
  test.use({ storageState: { cookies: [], origins: [] } });
  test('Add items to cart, via ui, then validate them on the checkout page', async ({ productsPage, productInfoPage, loginPage, cartPage }) => {
    const itemId1 = SignUpDataFactory.createProductId(2, 3);
    const itemId2 = SignUpDataFactory.createProductId(4, 6);
    logger.info(`Using product ids: ${itemId1}, ${itemId2}`);

    await test.step('Navigate to the login page without authentication', async () => {
      logger.info('Navigating to the login page without authentication');
      await loginPage.goToLoginWithoutAuth();
    });

    const productName1 = await test.step('Add the first product to the cart', async () => {
      await productsPage.goToSpecificProductInfoPageAndCloseAdIfVisible(itemId1);
      const name = await productInfoPage.addProductToCartAndReturnItsName();
      await productsPage.closeAdIfVisible();
      logger.info(`Added first product to cart: ${name}`);
      return name;
    });

    const productName2 = await test.step('Add the second product to the cart', async () => {
      await productsPage.goToSpecificProductInfoPageAndCloseAdIfVisible(itemId2);
      const name = await productInfoPage.addProductToCartAndReturnItsName();
      await productsPage.closeAdIfVisible();
      logger.info(`Added second product to cart: ${name}`);
      return name;
    });

    await test.step('Validate the products in the cart', async () => {
      logger.info('Validating products and quantities in the cart');
      await productsPage.goToCartPage();
      await expect(cartPage.getCartItem(productName1)).toBeVisible();
      await expect(cartPage.getCartItem(productName2)).toBeVisible();
      expect(await cartPage.getCartItemQuantity(itemId1)).toBe('1');
      expect(await cartPage.getCartItemQuantity(itemId2)).toBe('1');
    });

    await test.step('Proceed to checkout and expect the register popup', async () => {
      logger.info('Proceeding to checkout as an unauthenticated user, expecting the register popup');
      await cartPage.proceedToCheckoutButton.waitFor({ state: 'visible' });
      await cartPage.proceedToCheckoutButton.click();

      await expect(cartPage.registerPopup).toBeVisible();
      await expect(cartPage.registerPopupButton).toBeVisible();
    });

    await test.step('Dismiss the register popup', async () => {
      logger.info('Dismissing the register popup');
      await cartPage.registerPopupButton.click();
      await expect(cartPage.registerPopup).not.toBeVisible();
    });
  });
});

test.describe('negative auth tests', () => {
  test('Verify login via API fails for a user that does not exist', async ({ shoppingApi }) => {
    const nonExistentEmail = `non.existent.user.${Date.now()}@example.com`;
    const wrongPassword = 'definitely-not-a-real-password';

    const verificationBody = await test.step('Try to verify a non-existent user via API', async () => {
      logger.info(`Verifying login via API for a non-existent user: ${nonExistentEmail}`);
      const verificationResponse = await shoppingApi.verifyLogin(nonExistentEmail, wrongPassword);
      return await verificationResponse.json();
    });

    await test.step('Validate the API rejects the login attempt', async () => {
      logger.debug('Verification response body:', verificationBody);
      expect(verificationBody.responseCode).toBe(StatusCodes.NOT_FOUND);
      expect(verificationBody.message).toMatch('User not found!');
    });
  });
});
