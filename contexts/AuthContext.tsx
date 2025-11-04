import React, { createContext, useContext, useEffect, useState } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from '../utils/supabase';
import AsyncStorage from '@react-native-async-storage/async-storage';

const REMEMBER_ME_KEY = 'rememberMe';

interface AuthContextType {
  session: Session | null;
  user: User | null;
  loading: boolean;
  signUp: (email: string, password: string, username: string) => Promise<{ error: any }>;
  signIn: (email: string, password: string, rememberMe: boolean) => Promise<{ error: any }>;
  signInWithGoogle: () => Promise<{ error: any }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Initialize auth session
    const initializeAuth = async () => {
      try {
        const rememberMe = await AsyncStorage.getItem(REMEMBER_ME_KEY);
        console.log('🔐 AuthContext: Remember Me preference:', rememberMe);

        // Get existing session
        console.log('🔍 AuthContext: Checking for existing session...');
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();

        if (sessionError) {
          console.warn('⚠️ AuthContext: Error retrieving session:', sessionError.message);
          // Clear potentially corrupted token
          await AsyncStorage.removeItem('sb-' + process.env.EXPO_PUBLIC_SUPABASE_URL?.split('.')[0] + '-auth-token');
        }

        if (session) {
          console.log('✅ AuthContext: Session found!');
          console.log('📧 AuthContext: User email:', session.user.email);
          setSession(session);
          setUser(session.user);
        } else {
          console.log('ℹ️ AuthContext: No existing session found');
          setSession(null);
          setUser(null);
        }

        setLoading(false);
      } catch (error) {
        console.error('❌ AuthContext: Error initializing auth:', error);
        // Reset to clean state if initialization fails
        setSession(null);
        setUser(null);
        setLoading(false);
      }
    };

    initializeAuth();

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      console.log('🔄 AuthContext: Auth state changed:', _event);

      if (_event === 'SIGNED_OUT') {
        // Clear remember me on sign out
        await AsyncStorage.removeItem(REMEMBER_ME_KEY);
        setSession(null);
        setUser(null);
      } else if (_event === 'SIGNED_IN' || _event === 'TOKEN_REFRESHED') {
        if (session) {
          console.log('✅ AuthContext: User authenticated');
          setSession(session);
          setUser(session.user);
        }
      } else if (session) {
        console.log('🔄 AuthContext: Updating session');
        setSession(session);
        setUser(session.user);
      }
    });

    return () => {
      if (subscription) {
        subscription.unsubscribe();
      }
    };
  }, []);

  const signUp = async (email: string, password: string, username: string) => {
    try {
      console.log('📝 SignUp: Starting signup process...', { email, username });

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            username: username,
            full_name: username,
          }
        }
      });

      if (error) {
        console.error('❌ SignUp: Auth signup failed:', error);
        return { error };
      }

      if (data.user) {
        console.log('✅ SignUp: User created successfully:', data.user.id);

        // Store remember me as true by default for new signups
        await AsyncStorage.setItem(REMEMBER_ME_KEY, 'true');

        // Wait a moment for the database trigger to create the profile
        await new Promise(resolve => setTimeout(resolve, 1000));

        // Try to update the profile with username (in case trigger didn't set it)
        try {
          const { error: updateError } = await supabase
            .from('profiles')
            .update({
              username: username,
              full_name: username,
              updated_at: new Date().toISOString()
            })
            .eq('id', data.user.id);

          if (updateError) {
            console.warn('⚠️ SignUp: Could not update profile (trigger may have handled it):', updateError.message);
          } else {
            console.log('✅ SignUp: Profile updated with username:', username);
          }
        } catch (updateErr) {
          // Non-critical error, trigger should have created the profile
          console.warn('⚠️ SignUp: Profile update attempt failed (not critical):', updateErr);
        }
      }

      return { error: null };
    } catch (err) {
      console.error('❌ SignUp: Unexpected error:', err);
      return { error: err };
    }
  };

  const signIn = async (email: string, password: string, rememberMe: boolean) => {
    try {
      console.log('🔑 AuthContext: Signing in with Remember Me:', rememberMe);
      // Store the remember me preference BEFORE login
      await AsyncStorage.setItem(REMEMBER_ME_KEY, rememberMe.toString());

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error('❌ AuthContext: Sign in failed:', error.message);
        // If login fails, remove the preference
        await AsyncStorage.removeItem(REMEMBER_ME_KEY);
        return { error };
      }

      if (data?.session) {
        console.log('✅ AuthContext: Sign in successful!');
        return { error: null };
      }

      return { error: new Error('Sign in failed - no session returned') };
    } catch (err: any) {
      console.error('❌ AuthContext: Sign in failed:', err?.message || err);
      await AsyncStorage.removeItem(REMEMBER_ME_KEY);
      return { error: err };
    }
  };

  const signInWithGoogle = async () => {
    try {
      // Set remember me to true for OAuth logins by default
      await AsyncStorage.setItem(REMEMBER_ME_KEY, 'true');

      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
      });

      return { error };
    } catch (err) {
      console.error('Google sign in error:', err);
      return { error: err };
    }
  };

  const signOut = async () => {
    // Clear remember me preference on sign out
    await AsyncStorage.removeItem(REMEMBER_ME_KEY);
    await supabase.auth.signOut();
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        loading,
        signUp,
        signIn,
        signInWithGoogle,
        signOut,
      }}
    >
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
