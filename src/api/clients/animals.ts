import { z } from 'zod';
import type { Http } from '../http.ts';
import { animal } from '../schemas/farm.ts';

export type NewAnimal = { type: string; amount: number };

export class AnimalsApi {
  constructor(private readonly http: Http) {}

  list() {
    return this.http.get('animals', z.array(animal));
  }

  add(newAnimal: NewAnimal) {
    return this.http.post('animals', animal, newAnimal);
  }
}
