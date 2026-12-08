import { step } from '@support/step.ts';
import { Component } from '../component.ts';

export class ConfirmationModal extends Component {
  readonly title = this.root.getByTestId('confirmation-modal-title');
  readonly message = this.root.getByTestId('confirmation-modal-message');
  readonly confirmButton = this.root.getByTestId('confirmation-modal-confirm');
  readonly cancelButton = this.root.getByTestId('confirmation-modal-cancel');

  @step
  async confirm() {
    await this.confirmButton.click();
  }

  @step
  async cancel() {
    await this.cancelButton.click();
  }
}
