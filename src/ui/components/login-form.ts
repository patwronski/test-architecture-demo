import { step } from '@support/step.ts';
import { Form } from './form.ts';

export class LoginForm extends Form {
  readonly email = this.root.getByTestId('email-input');
  readonly password = this.root.getByTestId('password-input');
  readonly submit = this.root.getByTestId('login-submit-btn');

  @step
  async signIn({ email, password }: { email: string; password: string }) {
    await this.email.fill(email);
    await this.password.fill(password);
    await this.submit.click();
  }
}
