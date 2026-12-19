import { faker } from '@faker-js/faker';
import type { CustomerInformation } from '../types';

// Fixed values the checkout overview shows for every order.
export const PAYMENT_INFORMATION = 'SauceCard #31337';
export const SHIPPING_INFORMATION = 'Free Pony Express Delivery!';
export const TAX_RATE = 0.08;

export const ORDER_COMPLETE_HEADER = 'Thank you for your order!';
export const ORDER_COMPLETE_TEXT =
  'Your order has been dispatched, and will arrive just as fast as the pony can get there!';

// Fresh, valid customer details for each checkout.
export function buildCustomerInformation(
  overrides: Partial<CustomerInformation> = {},
): CustomerInformation {
  return {
    firstName: faker.person.firstName(),
    lastName: faker.person.lastName(),
    postalCode: faker.location.zipCode('#####'),
    ...overrides,
  };
}
