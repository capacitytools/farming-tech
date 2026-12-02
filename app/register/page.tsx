'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  async function handleRegister(e: any) {
    e.preventDefault();
    if (!fullName || !email || !password) return alert('Please fill all required fields');
    setBusy(true);
    setMsg('');

    const supabase = createClient();
    
    // 1. Create the auth user
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
        }
      }
    });

    if (error) {
      setMsg('Error: ' + error.message);
      setBusy(false);
      return;
    }

    // 2. Insert the profile (this uses the existing profiles table)
    if (data.user) {
      await supabase.from('profiles').upsert({
        id: data.user.id,
        full_name: fullName,
        email: email,
        whatsapp: whatsapp,
        role: 'member'
      });
    }

    setMsg('✅ Account created! Check your email to verify.');
    setTimeout(() => router.push('/login'), 2000);
    setBusy(false);
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white p-6 rounded-3xl shadow-xl border border-gray-100">
        
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-forest-600 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-md">
            <span className="text-3xl">🌾</span>
          </div>
          <h1 className="text-2xl font-extrabold text-forest-900">Create Your Free Account</h1>
          <p className="text-xs text-gray-500 mt-1">Join 10,000+ farmers, tech gurus, and business owners.</p>
        </div>

        {msg && (
          <div className={`p-3 rounded-xl text-xs font-bold mb-4 ${msg.startsWith('Error') ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-700'}`}>
            {msg}
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-3">
          <div>
            <label className="text-[10px] font-bold text-gray-500 uppercase">Full Name *</label>
            <input 
              className="w-full p-3 mt-1 rounded-xl border border-gray-200 text-sm outline-none focus:ring-2 focus:ring-forest-500" 
              placeholder="e.g. Akinsuroju Olubunmi" 
              value={fullName} 
              onChange={(e) => setFullName(e.target.value)} 
              required
            />
          </div>

          <div>
            <label className="text-[10px] font-bold text-gray-500 uppercase">Email Address *</label>
            <input 
              type="email"
              className="w-full p-3 mt-1 rounded-xl border border-gray-200 text-sm outline-none focus:ring-2 focus:ring-forest-500" 
              placeholder="you@example.com" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              required
            />
          </div>

          <div>
            <label className="text-[10px] font-bold text-gray-500 uppercase">WhatsApp Number</label>
            <input 
              type="tel"
              className="w-full p-3 mt-1 rounded-xl border border-gray-200 text-sm outline-none focus:ring-2 focus:ring-forest-500" 
              placeholder="+234 800 000 0000" 
              value={whatsapp} 
              onChange={(e) => setWhatsapp(e.target.value)} 
            />
          </div>

          <div>
            <label className="text-[10px] font-bold text-gray-500 uppercase">Password *</label>
            <input 
              type="password"
              className="w-full p-3 mt-1 rounded-xl border border-gray-200 text-sm outline-none focus:ring-2 focus:ring-forest-500" 
              placeholder="At least 6 characters" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              required
            />
          </div>

          <button 
            type="submit" 
            disabled={busy}
            className="w-full bg-forest-600 text-white py-4 rounded-xl font-extrabold text-sm shadow-lg active:scale-95 transition-transform disabled:opacity-50"
          >
            {busy ? 'Creating Account...' : '🚀 CREATE FREE ACCOUNT'}
          </button>
        </form>

        <div className="mt-6 text-center text-xs text-gray-500">
          Already have an account? <Link href="/login" className="text-forest-600 font-bold underline">Log in here</Link>
        </div>

      </div>
    </div>
  );
}