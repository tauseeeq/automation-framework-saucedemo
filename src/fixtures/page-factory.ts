import type { Page } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { InventoryPage } from '../pages/inventory.page';
import { ProductDetailsPage } from '../pages/product-details.page';
import { CartPage } from '../pages/cart.page';
import { CheckoutInformationPage } from '../pages/checkout-information.page';
import { CheckoutOverviewPage } from '../pages/checkout-overview.page';
import { CheckoutCompletePage } from '../pages/checkout-complete.page';
import { HeaderComponent } from '../components/header.component';
import { SideMenuComponent } from '../components/side-menu.component';

// Creates page objects on first use. Steps reach every page and component
// through this single factory.
export class PageFactory {
  private readonly cache = new Map<string, unknown>();

  constructor(private readonly page: Page) {}

  private get<T>(key: string, create: () => T): T {
    if (!this.cache.has(key)) {
      this.cache.set(key, create());
    }
    return this.cache.get(key) as T;
  }

  get login(): LoginPage {
    return this.get('login', () => new LoginPage(this.page));
  }

  get inventory(): InventoryPage {
    return this.get('inventory', () => new InventoryPage(this.page));
  }

  get productDetails(): ProductDetailsPage {
    return this.get('productDetails', () => new ProductDetailsPage(this.page));
  }

  get cart(): CartPage {
    return this.get('cart', () => new CartPage(this.page));
  }

  get checkoutInformation(): CheckoutInformationPage {
    return this.get('checkoutInformation', () => new CheckoutInformationPage(this.page));
  }

  get checkoutOverview(): CheckoutOverviewPage {
    return this.get('checkoutOverview', () => new CheckoutOverviewPage(this.page));
  }

  get checkoutComplete(): CheckoutCompletePage {
    return this.get('checkoutComplete', () => new CheckoutCompletePage(this.page));
  }

  get header(): HeaderComponent {
    return this.get('header', () => new HeaderComponent(this.page));
  }

  get menu(): SideMenuComponent {
    return this.get('menu', () => new SideMenuComponent(this.page));
  }
}
