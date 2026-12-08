import { Component } from '../component.ts';

// public/components/header.html; links are filled in by navigation.js depending on the session.
export class Navbar extends Component {
  readonly profile = this.root.getByTestId('nav-profile');
  readonly login = this.root.getByTestId('nav-login');
  readonly logout = this.root.getByTestId('logout-btn');

  link(name: string) {
    return this.root.getByTestId(`nav-${name}`);
  }
}
