import Keycloak from 'keycloak-js';
import {pageMoves} from './keycloak-init.factory';

describe('pageMoves', () => {
  const setup = () => {
    const went: string[][] = [];
    const location = {
      href: 'https://monitoring.example/page',
      assign: (url: string) => went.push(['assign', url]),
      replace: (url: string) => went.push(['replace', url]),
    } as unknown as Location;
    const adapter = {
      createLoginUrl: async (options?: {prompt?: string}) => `sign-in ${options?.prompt}`,
      createLogoutUrl: () => 'sign-out',
      createRegisterUrl: async () => 'register',
      createAccountUrl: () => 'account',
    } as unknown as Keycloak;
    return {moves: pageMoves(() => adapter, location), went};
  };

  it('replaces the page when it only looks for the present sign-in, and leaves it when a person signs in', async () => {
    const {moves, went} = setup();
    void moves.login({prompt: 'none'});
    await vi.waitFor(() => expect(went).toHaveLength(1));
    void moves.login();
    await vi.waitFor(() => expect(went).toHaveLength(2));
    expect(went).toEqual([['replace', 'sign-in none'], ['assign', 'sign-in undefined']]);
  });

  it('makes the other moves as keycloak-js does', async () => {
    const {moves, went} = setup();
    await moves.logout();
    void moves.register();
    await vi.waitFor(() => expect(went).toHaveLength(2));
    void moves.accountManagement();
    await vi.waitFor(() => expect(went).toHaveLength(3));
    expect(went).toEqual([['replace', 'sign-out'], ['assign', 'register'], ['assign', 'account']]);
    expect(moves.redirectUri()).toBe('https://monitoring.example/page');
    expect(moves.redirectUri({redirectUri: 'https://monitoring.example/'})).toBe('https://monitoring.example/');
  });
});
