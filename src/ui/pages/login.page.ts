import { LoginForm } from '../components/login-form.ts';
import { AppPage } from './app-page.ts';

export class LoginPage extends AppPage {
  static readonly path = '/login.html';

  readonly form = new LoginForm(this.page.getByTestId('login-form'));
}
