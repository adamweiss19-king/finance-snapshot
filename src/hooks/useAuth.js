import { useEffect, useState } from 'react';
import { supabase } from '../utils/supabaseClient';

/** Who is logged in. `isReady` is false until the stored login has been checked. */
export function useAuth() {
  const [state, setState] = useState({ user: null, isReady: false });

  useEffect(() => {
    // Supabase repeats this event when the tab regains focus. Keeping the same object
    // for the same person stops that from reloading the app under unsaved work.
    const update = (session) => setState((prev) => {
      const user = session?.user || null;
      return prev.isReady && prev.user?.id === user?.id ? prev : { user, isReady: true };
    });

    supabase.auth.getSession()
      .then(({ data: { session } }) => update(session))
      .catch(() => update(null));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => update(session));
    return () => subscription.unsubscribe();
  }, []);

  return state;
}
