import { Component } from '../component.ts';

// Toasts from public/js/components/notification.js; several can be on screen, the newest is last.
export class Notifications extends Component {
  readonly success = this.root.locator('.notification.success .notification-message').last();
  readonly error = this.root.locator('.notification.error .notification-message').last();
  readonly errors = this.root.locator('.notification.error');
}
