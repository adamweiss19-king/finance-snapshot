import { useState } from 'react';
import { supabase } from '../utils/supabaseClient';

export default function AuthLobby({ onGuest }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  // The Engine for Email/Password
  const handleEmailAuth = async (e, isSignUp) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    const { data, error } = isSignUp
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      setMessage(`❌ ${error.message}`);
    } else {
      setMessage(data.session ? '✅ Welcome!' : '✅ Check your email to confirm!');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full border border-slate-100">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-black text-slate-800">FinShot</h1>
          <p className="text-slate-500 font-medium mt-2">
            Create a free account to save your snapshots and open them on any device.
          </p>
        </div>

        {/* The Email Form */}
        <form className="flex flex-col gap-4">
          <input 
            type="email" 
            placeholder="Email Address" 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none"
          />
          <input 
            type="password" 
            placeholder="Password" 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none"
          />
          
          <div className="flex gap-3 mt-2">
            <button 
              onClick={(e) => handleEmailAuth(e, false)} 
              disabled={loading}
              className="flex-1 bg-indigo-600 text-white font-bold py-3 rounded-xl hover:bg-indigo-700 transition disabled:opacity-50"
            >
              {loading ? '...' : 'Log In'}
            </button>
            <button 
              onClick={(e) => handleEmailAuth(e, true)} 
              disabled={loading}
              className="flex-1 bg-slate-100 text-slate-600 font-bold py-3 rounded-xl hover:bg-slate-200 transition disabled:opacity-50"
            >
              Sign Up
            </button>
          </div>
        </form>

        <p className="mt-6 text-xs text-slate-400 text-center">
          Only you can open your snapshots by logging in. The person who runs this app has access to its database, so don't enter account numbers or passwords.
        </p>

        {/* Status Message */}
        {message && (
          <div className="mt-6 p-4 bg-slate-50 rounded-lg text-center text-sm font-bold text-slate-700">
            {message}
          </div>
        )}
        {/* THE GUEST MODE BUTTON (Moved OUTSIDE the message block!) */}
        <div className="mt-8 pt-6 border-t border-slate-200 text-center">
          <p className="text-sm text-slate-500 mb-3">Just want to test the app?</p>
          <button 
            onClick={onGuest}
            className="w-full bg-slate-100 text-slate-600 font-bold py-3 rounded-xl hover:bg-slate-200 transition"
          >
            🕵️‍♂️ Continue as Guest (Sandbox Mode)
          </button>
        </div>

      </div>
    </div>
  );
}
