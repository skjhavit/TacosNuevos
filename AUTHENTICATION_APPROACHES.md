# Authentication Approaches - POCApp

This project demonstrates **two different Okta authentication approaches** for React Native iOS apps.

## 🌿 Git Branches

### `main` - Browser-Based Authentication (OAuth 2.0 + PKCE)
**Recommended for production apps**

### `feature/okta-idx-in-app-login` - Custom In-App Authentication
**Alternative for native app UX**

---

## Approach 1: Browser-Based Auth (main branch)

### How It Works
1. User taps "Login with Okta"
2. iOS Safari opens Okta's login page
3. User enters credentials in browser
4. After auth, redirected back to app via URL scheme (`com.pocapp:/callback`)
5. App receives authorization code
6. SDK exchanges code for tokens using PKCE
7. Home screen shows user profile

### Pros
- ✅ **Most secure** - follows OAuth 2.0 best practices
- ✅ **RFC 8252 compliant** (OAuth for Native Apps)
- ✅ **Apple App Store approved** approach
- ✅ **SSO support** - shares session with Safari
- ✅ **User can verify URL** - sees Okta's domain
- ✅ **Password manager integration** - Safari autofill works
- ✅ **PKCE security** - no client secret needed
- ✅ **Easier to maintain**

### Cons
- ❌ UX differs from pure native apps
- ❌ Requires browser redirect
- ❌ Less customization of login UI

### Files
- `src/contexts/AuthContext.tsx` - Browser auth context
- `src/screens/LoginScreen.tsx` - Login button (triggers browser)
- `src/screens/HomeScreen.tsx` - Home screen
- `src/navigation/AppNavigator.tsx` - Navigation

### Switch to this approach
```bash
git checkout main
npx react-native run-ios
```

---

## Approach 2: Custom In-App Auth (feature/okta-idx-in-app-login branch)

### How It Works
1. User sees username/password fields in-app
2. Enters credentials directly in the app
3. App calls Okta Authentication API: `signIn({ username, password })`
4. SDK retrieves session token and exchanges for access token
5. No browser redirect - fully native experience
6. Home screen shows user profile

### Pros
- ✅ **Native UX** - no browser redirect
- ✅ **Fully customizable UI** - control every pixel
- ✅ **Feels like Amazon/Target** apps
- ✅ **Single app experience**
- ✅ **Custom branding** options

### Cons
- ❌ **Less secure** than browser-based flow
- ❌ **No SSO** - can't share session with other apps
- ❌ **Phishing risk** - users can't verify URL
- ❌ **More complex** to handle MFA, password policies
- ❌ **May violate OAuth best practices** for some use cases
- ❌ **Apple may scrutinize** embedded auth flows

### Files
- `src/contexts/CustomAuthContext.tsx` - Custom auth with username/password
- `src/screens/CustomLoginScreen.tsx` - Login form with inputs
- `src/screens/CustomHomeScreen.tsx` - Home screen
- `src/navigation/CustomAuthNavigator.tsx` - Navigation

### Switch to this approach
```bash
git checkout feature/okta-idx-in-app-login
npx react-native run-ios
```

---

## 📊 Side-by-Side Comparison

| Feature | Browser Auth (main) | Custom In-App (feature branch) |
|---------|-------------------|-------------------------------|
| **Security** | ⭐⭐⭐⭐⭐ Highest | ⭐⭐⭐ Good |
| **UX** | ⭐⭐⭐ Browser redirect | ⭐⭐⭐⭐⭐ Native |
| **SSO Support** | ✅ Yes | ❌ No |
| **Customization** | ⭐⭐ Limited | ⭐⭐⭐⭐⭐ Full control |
| **Maintenance** | ⭐⭐⭐⭐ Easy | ⭐⭐⭐ More complex |
| **App Store** | ✅ Recommended | ⚠️ May be scrutinized |
| **Password Managers** | ✅ Works | ❌ Doesn't work |
| **OAuth Standards** | ✅ RFC 8252 | ⚠️ Non-standard |

---

## 🔄 Switching Between Approaches

The beauty of using git branches is you can **switch back and forth** without losing either implementation!

### Test Browser Auth
```bash
git checkout main
npx react-native run-ios
# Test with browser redirect
```

### Test Custom In-App Auth
```bash
git checkout feature/okta-idx-in-app-login
npx react-native run-ios
# Test with in-app login form
```

### See What Changed
```bash
git diff main feature/okta-idx-in-app-login
```

### Merge Custom Auth to Main (if you decide to use it)
```bash
git checkout main
git merge feature/okta-idx-in-app-login
```

---

## 💡 Recommendations

### For Production Apps
**Use browser-based auth (main branch)** because:
- Industry best practice
- Most secure
- Apple-approved
- Easier long-term maintenance

### For Internal/Enterprise Apps
**Custom in-app auth may be acceptable** if:
- You control the Okta org
- Users are employees (not consumers)
- UX is priority over strict OAuth compliance
- You handle MFA and password policies

### For POC/Demo
**Try both!** That's why we have two branches:
1. Demo browser auth first - show security
2. Demo custom auth second - show UX
3. Let stakeholders decide based on their priorities

---

## 🧪 Testing Both Approaches

### Test Browser Auth (main)
1. Checkout `main` branch
2. Run app
3. Tap "Login with Okta"
4. Safari opens
5. Enter Okta credentials
6. Redirected back to app
7. ✅ See user profile

### Test Custom In-App Auth (feature branch)
1. Checkout `feature/okta-idx-in-app-login`
2. Run app
3. See username/password fields
4. Enter credentials in-app
5. No browser redirect
6. ✅ See user profile

---

## 🔐 Okta Configuration Requirements

Both approaches use the **same Okta configuration**:
- **Issuer**: `https://login-qa-customer.cargill.com/oauth2/auszzmfs36uUBqxYU0h7`
- **Client ID**: `0oa2jt1ncajFZjObu0h8`
- **Redirect URI**: `com.pocapp:/callback` (only needed for browser auth)

For custom in-app auth:
- Okta app must allow **Password** grant type
- Or use **Authorization Code** with public client

---

## 📝 Next Steps

1. **Test both approaches** on simulator
2. **Test both on physical iPhone**
3. **Compare UX** with stakeholders
4. **Evaluate security requirements**
5. **Choose the approach** that fits your needs
6. **Merge chosen branch** to main if needed

Remember: Switching branches is safe and reversible! Try both and see which works best for your use case.
