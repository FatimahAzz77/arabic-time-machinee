import { useEffect, useState } from 'react';
import { supabase } from '../utils/supabase.js';
import AuthPage from '../pages/AuthPage.jsx';

export default function AuthGate({ children }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const { data: { subscription } } =
      supabase.auth.onAuthStateChange((event, session) => {
        setSession(session);
        setLoading(false);
      });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) {
    return (
      <main className="center">
        <p>Memuat akun...</p>
      </main>
    );
  }

  if (!session) {
    return <AuthPage />;
  }

  return children(session.user);
}
