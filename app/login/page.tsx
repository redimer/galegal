'use client';

import { signIn } from 'next-auth/react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [email, setEmail] = useState('seller1@example.com');
  const [password, setPassword] = useState('devpass');
  const [error, setError] = useState('');
  const router = useRouter();

  return (
    <div className="max-w-md mx-auto card">
      <h1 className="text-xl font-semibold mb-4">Login</h1>
      <form
        className="space-y-3"
        onSubmit={async (e) => {
          e.preventDefault();
          const res = await signIn('credentials', { email, password, redirect: false });
          if (res?.error) setError('Invalid credentials');
          else router.push('/seller/cases');
        }}
      >
        <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input type="password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <p className="text-red-600">{error}</p>}
        <button className="btn w-full" type="submit">Sign in</button>
      </form>
    </div>
  );
}
