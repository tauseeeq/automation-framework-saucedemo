export interface UserCredentials {
  username: string;
  password: string;
}

// keys of the test accounts listed on the saucedemo login page
export type UserKey =
  'standard' | 'locked_out' | 'problem' | 'performance_glitch' | 'error' | 'visual';

export interface Product {
  name: string;
  description: string;
  price: number;
}

export interface CustomerInformation {
  firstName: string;
  lastName: string;
  postalCode: string;
}

export interface OrderSummary {
  itemTotal: number;
  tax: number;
  total: number;
}

export type SortOption =
  'Name (A to Z)' | 'Name (Z to A)' | 'Price (low to high)' | 'Price (high to low)';
