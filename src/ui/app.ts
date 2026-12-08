import { type Page, test } from '@playwright/test';
import { Footer } from './components/footer.ts';
import { Navbar } from './components/navbar.ts';
import { Notifications } from './components/notifications.ts';
import type { AppPage, PageType } from './pages/app-page.ts';

// The shell every page is rendered in: navigation and notifications live here, pages plug into it.
export class App {
  readonly navbar: Navbar;
  readonly notifications: Notifications;
  readonly footer: Footer;

  constructor(readonly page: Page) {
    this.navbar = new Navbar(page.locator('nav.navbar'));
    this.notifications = new Notifications(page.locator('.notifications-container'));
    this.footer = new Footer(page.locator('footer.footer'));
  }

  open<T extends AppPage>(target: PageType<T>): Promise<T> {
    return test.step(
      `open ${target.path}`,
      async () => {
        await this.page.goto(target.path);
        return new target(this.page);
      },
      { box: true },
    );
  }

  // For pages reached by a redirect rather than by navigation.
  on<T extends AppPage>(target: PageType<T>): T {
    return new target(this.page);
  }
}
