import { AppPage } from './app-page.ts';

export class ProfilePage extends AppPage {
  static readonly path = '/profile.html';

  readonly userId = this.page.getByTestId('user-id');
  readonly displayedName = this.page.getByTestId('displayed-name');
  readonly email = this.page.getByTestId('email-value');
}
