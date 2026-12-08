import { z } from 'zod';
import type { Http } from '../http.ts';
import { session } from '../schemas/user.ts';

export type Credentials = { email: string; password: string };
export type NewUser = Credentials & { displayedName: string };

export class AuthApi {
  constructor(private readonly http: Http) {}

  register(user: NewUser) {
    return this.http.post('register', session, user);
  }

  login(credentials: Credentials) {
    return this.http.post('login', session, credentials);
  }

  logout() {
    return this.http.post('logout', z.undefined());
  }
}
