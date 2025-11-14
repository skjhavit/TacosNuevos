import React, {createContext, useContext, useState, useEffect} from 'react';
import {
  createConfig,
  signIn,
  signOut,
  getUser,
  EventEmitter,
  isAuthenticated,
  revokeAccessToken,
  clearTokens,
} from '@okta/okta-react-native';
import {OKTA_CONFIG} from '../config/okta.config';

interface User {
  name?: string;
  email?: string;
  preferred_username?: string;
  sub?: string;
  [key: string]: any;
}

interface AuthContextType {
  isAuth: boolean;
  user: User | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  error: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const CustomAuthProvider: React.FC<{children: React.ReactNode}> = ({
  children,
}) => {
  const [isAuth, setIsAuth] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Initialize Okta configuration
    const initOkta = async () => {
      try {
        await createConfig({
          clientId: OKTA_CONFIG.clientId,
          redirectUri: OKTA_CONFIG.redirectUri,
          endSessionRedirectUri: OKTA_CONFIG.endSessionRedirectUri,
          discoveryUri: OKTA_CONFIG.issuer,
          scopes: OKTA_CONFIG.scopes,
          requireHardwareBackedKeyStore:
            OKTA_CONFIG.requireHardwareBackedKeyStore,
        });

        // Check if user is already authenticated
        const authenticated = await isAuthenticated();

        if (authenticated) {
          try {
            const userInfo = await getUser();
            setUser(userInfo);
            setIsAuth(true);
          } catch (userErr) {
            // If we can't get user info, treat as not authenticated
            console.log('User not authenticated, clearing session');
            setIsAuth(false);
            setUser(null);
          }
        } else {
          setIsAuth(false);
          setUser(null);
        }
      } catch (err) {
        console.error('Failed to initialize Okta:', err);
        setError(err instanceof Error ? err.message : 'Failed to initialize');
        setIsAuth(false);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    initOkta();

    // Listen for sign-in success events
    const signInSuccessListener = EventEmitter.addListener(
      'signInSuccess',
      async (e: any) => {
        try {
          console.log('Sign in success event:', e);
          const userInfo = await getUser();
          setUser(userInfo);
          setIsAuth(true);
          setError(null);
          setLoading(false);
        } catch (err) {
          console.error('Failed to get user info:', err);
          setError(err instanceof Error ? err.message : 'Failed to get user');
          setIsAuth(false);
          setUser(null);
          setLoading(false);
        }
      },
    );

    // Listen for sign-out events
    const signOutListener = EventEmitter.addListener('signOutSuccess', () => {
      setUser(null);
      setIsAuth(false);
      setError(null);
      setLoading(false);
    });

    // Listen for errors
    const errorListener = EventEmitter.addListener('onError', (e: any) => {
      console.error('Okta error:', e);
      setError(e.error_message || e.message || 'An error occurred');
      setLoading(false);
    });

    return () => {
      signInSuccessListener.remove();
      signOutListener.remove();
      errorListener.remove();
    };
  }, []);

  const login = async (username: string, password: string) => {
    try {
      setError(null);
      setLoading(true);

      console.log('Attempting sign in with username:', username);

      // Use custom sign-in with username and password
      const result = await signIn({username, password});

      console.log('Sign in result:', result);

      // The SDK will emit signInSuccess event if successful
      // which will be handled by the event listener above

    } catch (err: any) {
      console.error('Login failed:', err);
      const errorMessage = err?.message || err?.detail?.message || 'Login failed';
      setError(errorMessage);
      setIsAuth(false);
      setUser(null);
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      setError(null);
      setLoading(true);

      // For custom sign-in flow, we need to revoke token and clear
      await revokeAccessToken();
      await clearTokens();

      setUser(null);
      setIsAuth(false);
      setError(null);
    } catch (err) {
      console.error('Logout failed:', err);
      setError(err instanceof Error ? err.message : 'Logout failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        isAuth,
        user,
        loading,
        login,
        logout,
        error,
      }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useCustomAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useCustomAuth must be used within a CustomAuthProvider');
  }
  return context;
};
