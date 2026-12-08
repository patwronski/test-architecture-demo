import type { Http } from '../http.ts';
import { user } from '../schemas/user.ts';

export class UsersApi {
  constructor(private readonly http: Http) {}

  profile() {
    return this.http.get('users/profile', user);
  }

  deleteProfile() {
    return this.http.delete('users/profile', user);
  }
}
