import { defineConfig } from 'allure';

export default defineConfig({
  name: 'Rolnopol test architecture',
  output: './allure-report',
  hideLabels: ['host', 'thread'],
  plugins: {
    awesome: {
      options: {
        reportName: 'Rolnopol test architecture',
        groupBy: ['parentSuite', 'suite', 'subSuite'],
      },
    },
  },
});
