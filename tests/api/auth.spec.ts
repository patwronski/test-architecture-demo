import { buildUser } from '@data/factories.ts';
import { expect, test } from '@fixtures';
import { knownBug } from '@support/known-bug.ts';

const invalidDisplayedName =
  'Displayed name must be 3-20 characters long and contain only letters, numbers, spaces, hyphens, and underscores';

test.describe('authentication', () => {
  test('new user can register, sign in and read their profile', { tag: '@smoke' }, async ({ api }) => {
    const details = buildUser();

    const registration = await api.auth.register(details);
    expect(registration.status).toBe(201);
    const { user } = registration.data();
    expect(user).toMatchObject({ email: details.email, displayedName: details.displayedName, isActive: true });

    const login = await api.auth.login({ email: details.email, password: details.password });
    expect(login.status).toBe(200);
    const { token } = login.data();

    const profile = await api.as(token).users.profile().data();
    expect(profile).toMatchObject({ id: user.id, email: details.email });
  });

  test(
    'signing out revokes the token',
    knownBug('A revoked token gets 403, the OpenAPI spec documents 401'),
    async ({ users }) => {
      const farmer = await users.create();

      const logout = await farmer.api.auth.logout();
      expect(logout.status).toBe(200);

      const profile = await farmer.api.users.profile();
      expect(profile.status).toBe(403);
      expect(profile.error).toBe('Invalid or expired token');
    },
  );

  test('email can be registered only once', async ({ api, users }) => {
    const farmer = await users.create();

    const duplicate = await api.auth.register(buildUser({ email: farmer.email }));

    expect(duplicate.status).toBe(409);
    expect(duplicate.error).toBe('User with this email already exists');
  });

  const invalidRegistrations = [
    {
      field: 'email',
      value: { email: 'farmer.example.com' },
      error: 'Validation failed: Email must be in a valid format',
    },
    {
      field: 'password',
      value: { password: 'ab' },
      error: 'Validation failed: Password must be at least 3 characters long',
    },
    { field: 'displayed name', value: { displayedName: 'Jo' }, error: `Validation failed: ${invalidDisplayedName}` },
    {
      field: 'displayed name',
      value: { displayedName: 'Farmer <script>' },
      error: `Validation failed: ${invalidDisplayedName}`,
    },
  ];

  for (const { field, value, error } of invalidRegistrations) {
    test(`registration rejects invalid ${field}: ${Object.values(value)[0]}`, async ({ api }) => {
      const response = await api.auth.register(buildUser(value));

      expect(response.status).toBe(400);
      expect(response.error).toBe(error);
    });
  }

  test('sign in fails with a wrong password or an unknown email', async ({ api, users }) => {
    const farmer = await users.create();

    await test.step('wrong password', async () => {
      const response = await api.auth.login({ email: farmer.email, password: `${farmer.password}x` });
      expect(response.status).toBe(401);
      expect(response.error).toBe('Invalid credentials');
    });

    await test.step('unknown email', async () => {
      const response = await api.auth.login({ email: buildUser().email, password: farmer.password });
      expect(response.status).toBe(401);
      expect(response.error).toBe('Invalid credentials');
    });
  });
});
