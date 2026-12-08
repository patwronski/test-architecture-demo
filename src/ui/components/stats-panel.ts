import { Component } from '../component.ts';

// The .stat-item blocks used on the financial and marketplace pages: a value above its label.
export class StatsPanel extends Component {
  value(label: string) {
    return this.root
      .locator('.stat-item')
      .filter({ has: this.root.page().locator('.stat-label', { hasText: label }) })
      .locator('.stat-value');
  }
}
