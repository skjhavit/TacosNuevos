import React, {createContext, useContext, useState, useEffect} from 'react';
import {
  createConfig,
  signIn,
  signOut,
  getUser,
  EventEmitter,
  isAuthenticated,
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
  login: () => Promise<void>;
  logout: () => Promise<void>;
  error: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{children: React.ReactNode}> = ({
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
      async () => {
        try {
          const userInfo = await getUser();
          setUser(userInfo);
          setIsAuth(true);
          setError(null);
        } catch (err) {
          console.error('Failed to get user info:', err);
          setError(err instanceof Error ? err.message : 'Failed to get user');
        }
      },
    );

    // Listen for sign-out events
    const signOutListener = EventEmitter.addListener('signOutSuccess', () => {
      setUser(null);
      setIsAuth(false);
      setError(null);
    });

    // Listen for errors
    const errorListener = EventEmitter.addListener('onError', (e: any) => {
      console.error('Okta error:', e);
      setError(e.error_message || 'An error occurred');
    });

    return () => {
      signInSuccessListener.remove();
      signOutListener.remove();
      errorListener.remove();
    };
  }, []);

  const login = async () => {
    try {
      setError(null);
      setLoading(true);
      await signIn();
    } catch (err) {
      console.error('Login failed:', err);
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      setError(null);
      setLoading(true);
      await signOut();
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

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
