# Okta Integration Guide - POCApp

## Overview
This React Native iOS app demonstrates complete Okta OAuth 2.0 + PKCE authentication flow.

## Configuration Summary

### Okta Application Settings
- **Type**: Native Application
- **Grant Types**: Authorization Code with PKCE
- **Issuer**: `https://login-qa-customer.cargill.com/oauth2/auszzmfs36uUBqxYU0h7`
- **Client ID**: `0oa2jt1ncajFZjObu0h8`
- **Redirect URI**: `com.pocapp:/callback`
- **Logout Redirect URI**: `com.pocapp:/callback`

### Required Okta Dashboard Configuration

1. **Sign in to Okta Admin Console**
   - Navigate to Applications → Applications
   - Click "Create App Integration"

2. **Create Native App**
   - Select "Native Application"
   - Click "Next"

3. **General Settings**
   - App integration name: `POCApp` (or your preferred name)
   - Grant type: Select "Authorization Code"
   - Ensure "Require PKCE" is checked

4. **Sign-in redirect URIs**
   - Add: `com.pocapp:/callback`

5. **Sign-out redirect URIs**
   - Add: `com.pocapp:/callback`

6. **Controlled access**
   - Choose who can access the app (e.g., "Allow everyone in your organization to access")

7. **Save** the application

8. **Note the Client ID** from the application details page

## iOS Configuration

### Info.plist
The app's `ios/POCApp/Info.plist` includes:
```xml
<key>CFBundleURLTypes</key>
<array>
  <dict>
    <key>CFBundleURLSchemes</key>
    <array>
      <string>com.pocapp</string>
    </array>
  </dict>
</array>
```

### AppDelegate.swift
The `AppDelegate.swift` handles OAuth redirects:
```swift
func application(
  _ app: UIApplication,
  open url: URL,
  options: [UIApplication.OpenURLOptionsKey : Any] = [:]
) -> Bool {
  return true
}
```

## Project Structure

```
POCApp/
├── src/
│   ├── config/
│   │   └── okta.config.ts          # Okta configuration
│   ├── contexts/
│   │   └── AuthContext.tsx         # Authentication state management
│   ├── navigation/
│   │   └── AppNavigator.tsx        # Navigation with auth flow
│   └── screens/
│       ├── LoginScreen.tsx         # Login UI
│       └── HomeScreen.tsx          # Protected home screen
├── ios/
│   └── POCApp/
│       ├── Info.plist              # URL scheme configuration
│       └── AppDelegate.swift       # URL handling
└── App.tsx                         # App entry point
```

## How It Works

### 1. Login Flow (PKCE)
1. User taps "Login with Okta" on `LoginScreen`
2. App calls `signIn()` from `@okta/okta-react-native`
3. iOS Safari opens with Okta's login page
4. User enters credentials on Okta's secure page
5. After authentication, Okta redirects to `com.pocapp:/callback?code=...`
6. iOS routes the callback to the app via URL scheme
7. SDK exchanges authorization code for tokens using PKCE
8. `AuthContext` receives `signInSuccess` event
9. App fetches user profile and navigates to `HomeScreen`

### 2. Token Management
- Access tokens and refresh tokens are stored securely by the SDK
- The `isAuthenticated()` method checks token validity
- Tokens are automatically used for authenticated requests

### 3. User Profile
- After login, the app calls `getUser()` to fetch ID token claims
- User info includes: name, email, username, subject ID, etc.
- All claims are displayed on the `HomeScreen`

### 4. Logout Flow
1. User taps "Logout" on `HomeScreen`
2. App calls `signOut()` from the SDK
3. iOS Safari opens Okta's logout endpoint
4. Okta clears the session and redirects back to app
5. `AuthContext` receives `signOutSuccess` event
6. App navigates back to `LoginScreen`

## Running the App

### On iOS Simulator

1. **Start Metro bundler**:
   ```bash
   npx react-native start
   ```

2. **In a new terminal, run**:
   ```bash
   npx react-native run-ios
   ```

3. **Test the flow**:
   - App opens showing Login screen
   - Tap "Login with Okta"
   - Safari View Controller opens with Okta login
   - Enter your Okta credentials
   - After authentication, you're redirected back to the app
   - Home screen displays with your user profile

### On Physical iPhone

1. **Connect your iPhone** via USB

2. **Open Xcode**:
   ```bash
   open ios/POCApp.xcworkspace
   ```

3. **Configure signing**:
   - Select POCApp target
   - Go to "Signing & Capabilities"
   - Select your Team
   - Xcode generates a provisioning profile

4. **Select your device** in Xcode's device selector

5. **Build and run** (Cmd + R)

6. **On first run**:
   - On iPhone: Settings → General → VPN & Device Management
   - Trust your developer certificate
   - Return to app and launch again

7. **Test the flow**:
   - Tap "Login with Okta"
   - Device browser opens Okta login
   - Enter credentials
   - Redirected back to app showing home screen

## Customization

### Changing the URL Scheme

If you want to use a different URL scheme:

1. **Update `ios/POCApp/Info.plist`**:
   ```xml
   <string>your.custom.scheme</string>
   ```

2. **Update `src/config/okta.config.ts`**:
   ```typescript
   redirectUri: 'your.custom.scheme:/callback',
   endSessionRedirectUri: 'your.custom.scheme:/callback',
   ```

3. **Update Okta application** redirect URIs in dashboard

4. **Rebuild** the iOS app

### Changing Okta Configuration

To use a different Okta org or application:

1. **Update `src/config/okta.config.ts`**:
   ```typescript
   export const OKTA_CONFIG = {
     issuer: '{{OKTA_DOMAIN}}/oauth2/{{AUTH_SERVER_ID}}',
     clientId: '{{OKTA_CLIENT_ID}}',
     // ... rest of config
   };
   ```

2. **Ensure** your Okta app has the correct redirect URIs configured

## Troubleshooting

### "Failed to initialize Okta"
- Check that `issuer` URL is correct and ends with authorization server ID
- Verify `clientId` matches your Okta application
- Ensure your device/simulator has internet connectivity

### "Redirect not working"
- Verify URL scheme in Info.plist matches redirectUri
- Check that AppDelegate.swift has URL handling method
- Rebuild the iOS app after Info.plist changes

### "Login opens but doesn't redirect back"
- Ensure redirect URIs in Okta match exactly (including `:/callback`)
- Check that URL scheme doesn't conflict with other apps
- Verify PKCE is enabled in Okta application settings

### "User info not loading"
- Check that `openid`, `profile`, and `email` scopes are requested
- Verify the user has these attributes in their Okta profile
- Check network connectivity during token exchange

## Security Notes

1. **PKCE (Proof Key for Code Exchange)** is used for security
   - No client secret is needed or stored in the app
   - Code verifier protects against authorization code interception

2. **Tokens are stored securely** by the SDK
   - iOS Keychain is used for token storage
   - Tokens are not accessible to other apps

3. **Browser-based auth** (not embedded webview)
   - Uses iOS Safari View Controller
   - Benefits from Safari's security features
   - Supports SSO across apps

## Next Steps

To extend this POC:

1. **Add protected API calls**:
   - Use `getAccessToken()` from the SDK
   - Include access token in API request headers

2. **Implement token refresh**:
   - SDK handles automatic token refresh
   - Use `offline_access` scope for refresh tokens

3. **Add more screens**:
   - Create additional protected screens
   - Use navigation guards based on `isAuth`

4. **Handle errors gracefully**:
   - Add error boundaries
   - Display user-friendly error messages
   - Implement retry logic

5. **Add Android support**:
   - Configure Android app in Okta
   - Set up Android URL scheme
   - Test on Android devices

## References

- [Okta React Native SDK](https://github.com/okta/okta-react-native)
- [OAuth 2.0 + PKCE Flow](https://oauth.net/2/pkce/)
- [React Navigation](https://reactnavigation.org/)
- [Okta Developer Docs](https://developer.okta.com/)
