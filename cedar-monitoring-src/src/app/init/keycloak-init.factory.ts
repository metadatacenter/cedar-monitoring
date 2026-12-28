import {KeycloakService} from "keycloak-angular";
import Keycloak, {KeycloakAdapter} from "keycloak-js";
import {globalAppConfig} from "../../environments/global-app-config";

function delay(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function waitForGlobalConfig() {
  while (true) {
    if (!globalAppConfig.loaded) {
      await delay(100);
    } else {
      break;
    }
  }
}

/**
 * Where the browser lets the sign-in host store nothing from a hidden frame, the adapter looks for the
 * present sign-in by sending the whole page there and back. As an ordinary move that trip is a step in the
 * browser's history, and Back returns to a page that sends itself away again. Replacing the page adds no step.
 *
 * keycloak-js takes one object that makes every such move. The others do what its own does.
 */
export function pageMoves(adapter: () => Keycloak, location: Location = window.location): KeycloakAdapter {
  const leave = (move: () => void) => {
    move();
    // The page is leaving, so nothing that waits for the move goes on.
    return new Promise<void>(() => {});
  };
  return {
    login: async (options) => {
      const url = await adapter().createLoginUrl(options);
      return leave(() => options?.prompt === 'none' ? location.replace(url) : location.assign(url));
    },
    logout: async (options) => location.replace(adapter().createLogoutUrl(options)),
    register: async (options) => {
      const url = await adapter().createRegisterUrl(options);
      return leave(() => location.assign(url));
    },
    accountManagement: async () => {
      const url = adapter().createAccountUrl();
      return leave(() => location.assign(url));
    },
    redirectUri: (options) => options?.redirectUri || location.href,
  };
}

export function initializeKeycloak(
  keycloak: KeycloakService
) {
  return async () => {
    await waitForGlobalConfig();
    return keycloak.init({
      config: {
        url: globalAppConfig.keycloakUrl,
        realm: 'CEDAR',
        clientId: 'cedar-frontend-monitoring',
      },
      initOptions: {
        onLoad: 'check-sso',
        silentCheckSsoRedirectUri: window.location.origin + '/assets/silent-check-sso.html',
        pkceMethod: 'S256',
        adapter: pageMoves(() => keycloak.getKeycloakInstance()),
      }
    });
  }
}
