import { step } from '@support/step.ts';
import { Form } from './form.ts';

export class RegisterForm extends Form {
  readonly displayedName = this.root.getByTestId('display-name-input');
  readonly email = this.root.getByTestId('email-input');
  readonly password = this.root.getByTestId('password-input');
  readonly submit = this.root.getByTestId('register-submit-btn');

  @step
  async register(details: { displayedName: string; email: string; password: string }) {
    await this.displayedName.fill(details.displayedName);
    await this.email.fill(details.email);
    await this.password.fill(details.password);
    await this.submit.click();
  }
}
