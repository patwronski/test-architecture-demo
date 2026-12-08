import { RegisterForm } from '../components/register-form.ts';
import { AppPage } from './app-page.ts';

export class RegisterPage extends AppPage {
  static readonly path = '/register.html';

  readonly form = new RegisterForm(this.page.getByTestId('register-form'));
}
