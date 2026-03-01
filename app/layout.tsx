import './globals.css';
import Link from 'next/link';
import { auth, signOut } from '@/lib/auth';

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  return (
    <html lang="en">
      <body>
        <header className="bg-white border-b mb-6">
          <div className="container py-3 flex justify-between">
            <nav className="flex gap-3 text-sm">
              <Link href="/seller/cases">Seller</Link>
              <Link href="/manager/queue">Manager</Link>
              <Link href="/reviewer/assigned">Reviewer</Link>
              <Link href="/standards">Standards</Link>
            </nav>
            <div className="text-sm flex gap-3 items-center">
              {session?.user ? (
                <>
                  <span>{session.user.email} ({(session.user as any).role})</span>
                  <form action={async () => { 'use server'; await signOut({ redirectTo: '/login' }); }}>
                    <button className="btn" type="submit">Logout</button>
                  </form>
                </>
              ) : <Link href="/login">Login</Link>}
            </div>
          </div>
        </header>
        <main className="container pb-8">{children}</main>
      </body>
    </html>
  );
}
