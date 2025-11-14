/**
 * Okta Configuration
 *
 * Configuration for Okta OAuth 2.0 authentication using PKCE flow
 */

export const OKTA_CONFIG = {
  // Okta issuer URL (authorization server)
  issuer: 'https://login-qa-customer.cargill.com/oauth2/auszzmfs36uUBqxYU0h7',

  // Client ID from Okta application
  clientId: '0oa2jt1ncajFZjObu0h8',

  // Redirect URI for OAuth callback (must match Okta app configuration)
  redirectUri: 'com.pocapp:/callback',

  // Logout redirect URI
  endSessionRedirectUri: 'com.pocapp:/callback',

  // OAuth scopes
  scopes: ['openid', 'profile', 'email', 'offline_access'],

  // Use PKCE for security
  requireHardwareBackedKeyStore: false,
};

export const APP_SCHEME = 'com.pocapp';
