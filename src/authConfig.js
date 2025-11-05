import { env } from './env'

export const msalConfig = {
  auth: {
    clientId: env.clientId,
    authority: env.authority, // This is a URL (e.g. https://login.microsoftonline.com/{your tenant ID})
    redirectUri: env.redirectPage,
  },
  cache: {
    cacheLocation: "sessionStorage", // This configures where your cache will be stored
    storeAuthStateInCookie: false, // Set this to "true" if you are having issues on IE11 or Edge
  }
};

// Add scopes here for ID token to be used at Microsoft identity platform endpoints.
export const loginRequest = {
  scopes: ["User.Read"],
  redirectStartPage: env.redirectPage,
  prompt: "select_account",
};

// Add the endpoints here for Microsoft Graph API services you'd like to use.
export const graphConfig = {
  graphMeEndpoint: "https://graph.microsoft.com/beta/me"
};