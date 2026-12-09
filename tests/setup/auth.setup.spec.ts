import { test as setup } from '../../src/fixtures/fixtures';
import { readFile, writeFile } from 'node:fs/promises';
import { SignUpDataFactory } from '../../src/test-data/ui-sign-up-data-factory';
import { Logger } from '../../src/utils/logger';

const logger = new Logger('auth.setup');

setup('Setup for the auth tests', async ({ loginPage, context }) => {
  const signUpData = SignUpDataFactory.createSignUpData();
  const customerAuthFile = '.customerAuth.json';
  const authState = {
    email: signUpData.email,
    password: signUpData.password,
  };

  logger.info(`Signing up a new customer: ${signUpData.email}`);
  await loginPage.completeSignup(signUpData);
  logger.info('Sign up completed');

  //store cookies and credentials
  logger.info(`Saving storage state to ${customerAuthFile}`);
  await context.storageState({ path: customerAuthFile });

  const existingAuth = await readFile(customerAuthFile, 'utf8')
    .then(JSON.parse)
    .catch((error) => {
      logger.warn('Could not read existing auth file, continuing with credentials only:', error);
      return {};
    });
  await writeFile(
    customerAuthFile,
    JSON.stringify(
      {
        ...authState,
        ...existingAuth,
      },
      null,
      2
    ),
    'utf8'
  );
  logger.info('Customer credentials saved');
});
