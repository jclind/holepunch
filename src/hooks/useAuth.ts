import { useEffect, useState } from 'react';
import {
  GoogleAuthProvider,
  linkWithPopup,
  onAuthStateChanged,
  signInAnonymously,
  signOut as fbSignOut,
  signInWithPopup,
  type User,
} from 'firebase/auth';
import { auth } from '../firebase';

export interface AuthState {
  user: User | null;
  loading: boolean;
  error: string | null;
}

export function useAuth(): AuthState & {
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
} {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (next) => {
      if (next) {
        setUser(next);
        setLoading(false);
        return;
      }
      try {
        await signInAnonymously(auth);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Sign-in failed');
        setLoading(false);
      }
    });
    return unsub;
  }, []);

  async function signInWithGoogle() {
    const provider = new GoogleAuthProvider();
    const current = auth.currentUser;
    if (current && current.isAnonymous) {
      await linkWithPopup(current, provider);
    } else {
      await signInWithPopup(auth, provider);
    }
  }

  async function signOut() {
    await fbSignOut(auth);
  }

  return { user, loading, error, signInWithGoogle, signOut };
}
