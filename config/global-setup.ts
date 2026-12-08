import { rmSync } from 'node:fs';

// Allure appends to its results folder, so every run starts from an empty one.
export default function globalSetup() {
  rmSync('allure-results', { recursive: true, force: true });
}
