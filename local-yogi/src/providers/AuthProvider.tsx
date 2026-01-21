import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Role } from '../types/db';
import { clearRole, loadRole, saveRole } from '../lib/roleStorage';
import type { Session, User } from '@supabase/supabase-js';

type AuthState = {
  session: Session | null;
  user: User | null;
  role: Role | null;
  loading: boolean;
  setRole: (role: Role) => Promise<void>;
  signOut: () => Promise<void>;
};

const Ctx = createContext<AuthState | null>(null);

export function useAuth() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAuth must be used within AuthProvider');
  return v;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [role, setRoleState] = useState<Role | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getSession();
      setSession(data.session ?? null);
      setUser(data.session?.user ?? null);

      // role priority: auth metadata -> secure store
      const metaRole = (data.session?.user?.user_metadata?.role as Role | undefined) ?? null;
      if (metaRole) {
        setRoleState(metaRole);
        await saveRole(metaRole);
      } else {
        const cached = await loadRole();
        setRoleState(cached);
      }

      setLoading(false);
    })();

    const { data: sub } = supabase.auth.onAuthStateChange(async (_event, newSession) => {
      setSession(newSession);
      setUser(newSession?.user ?? null);

      const metaRole = (newSession?.user?.user_metadata?.role as Role | undefined) ?? null;
      if (metaRole) {
        setRoleState(metaRole);
        await saveRole(metaRole);
      } else {
        const cached = await loadRole();
        setRoleState(cached);
      }
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  const setRole = async (newRole: Role) => {
    // Save in auth metadata (source of truth) + cache locally
    const { error } = await supabase.auth.updateUser({ data: { role: newRole } });
    if (error) throw error;
    setRoleState(newRole);
    await saveRole(newRole);
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setRoleState(null);
    await clearRole();
  };

  const value = useMemo<AuthState>(() => ({
    session, user, role, loading, setRole, signOut,
  }), [session, user, role, loading]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
