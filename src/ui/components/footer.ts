import { Component } from '../component.ts';

export class Footer extends Component {
  readonly navigation = this.root.getByRole('navigation', { name: 'Footer navigation' });
}
