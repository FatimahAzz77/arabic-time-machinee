import { useState } from 'react';
import { supabase } from '../utils/supabase.js';
import GameImage from '../components/ui/GameImage.jsx';

export default function AuthPage() {
  const [register, setRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();

    setLoading(true);
    setError('');
    setMessage('');

    try {
      if (register) {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: window.location.origin
          }
        });

        if (error) throw error;

        if (!data.session) {
          setMessage(
            'Silakan cek email untuk melakukan verifikasi akun.'
          );
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password
        });

        if (error) throw error;
      }
    } catch (err) {
      setError(err.message || 'Terjadi kesalahan.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page-desk" dir="ltr" lang="id">

      <GameImage
        assetId="bg_home"
        className="page-bg"
        fit="cover"
        eager
      />

      <section
        className="paper pad"
        style={{
          width: 'min(420px, 100%)',
          zIndex: 2,
          padding: '32px'
        }}
      >

        <div className="center-text">
          <h1 className="heading">
            The Arabic Time Machine
          </h1>

          <p className="ar ar-lg">
            رِحْلَةٌ عَبْرَ الزَّمَنِ
          </p>

          <h2>
            {register ? 'Buat Akun' : 'Selamat Datang'}
          </h2>

          <p className="muted">
            {register
              ? 'Mulai perjalanan sejarahmu!'
              : 'Masuk untuk melanjutkan petualanganmu.'}
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          style={{ display: 'grid', gap: '16px' }}
        >

          <label className="field">
            Email
            <input
              type="email"
              placeholder="Masukkan email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </label>

          <label className="field">
            Password
            <input
              type="password"
              placeholder="Minimal 6 karakter"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={
                register ? 'new-password' : 'current-password'
              }
              minLength={6}
              required
            />
          </label>

          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}

          {message && (
            <p className="note-paper" role="status">
              {message}
            </p>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
          >
            {loading
              ? 'Memproses...'
              : register
                ? 'Daftar Sekarang'
                : 'Masuk'}
          </button>

          <button
            type="button"
            className="link center-text"
            disabled={loading}
            onClick={() => {
              setRegister(!register);
              setError('');
              setMessage('');
              setPassword('');
            }}
          >
            {register
              ? 'Sudah punya akun? Login'
              : 'Belum punya akun? Daftar'}
          </button>

        </form>
      </section>
    </main>
  );
}