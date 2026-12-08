"use client";

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useAuth } from '@/components/AuthProvider';

interface NavbarProps {
  transparent?: boolean;
}

export function Navbar({ transparent = false }: NavbarProps) {
  const { user, logout, isReady } = useAuth();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 16);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const headerClasses = transparent
    ? `fixed top-0 left-0 right-0 z-50 transition-colors duration-300 ${
        isScrolled
          ? 'border-b border-zinc-800/70 bg-zinc-950/85 backdrop-blur-md'
          : 'border-b border-transparent bg-transparent'
      }`
    : 'sticky top-0 z-50 w-full border-b border-zinc-800 bg-zinc-950/90 backdrop-blur-md';

  return (
    <header className={`${headerClasses} px-6 py-4`}>
      <div className="mx-auto flex max-w-6xl items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-md border border-zinc-800/80 bg-zinc-900/80 p-1 backdrop-blur-sm">
            <Image
              src="/proxy-persona-logo.png"
              alt="Proxy Personas Logo"
              width={26}
              height={26}
              className="object-contain"
            />
          </div>
          <span className="text-lg font-medium tracking-tight text-white">Proxy Personas</span>
        </Link>

        <nav className="hidden items-center gap-6 text-sm text-zinc-300 md:flex">
          <Link href="/#pricing" className="transition-colors hover:text-white">
            Pricing
          </Link>
          <Link href="/privacy" className="transition-colors hover:text-white">
            Privacy
          </Link>
          <Link href="/terms" className="transition-colors hover:text-white">
            Terms
          </Link>
          {user ? (
            <Link href="/billing" className="transition-colors hover:text-white">
              Billing
            </Link>
          ) : null}
          {user?.role === 'admin' ? (
            <Link href="/admin/plans" className="text-sky-400 transition-colors hover:text-sky-300">
              Admin
            </Link>
          ) : null}
        </nav>

        <div className="flex items-center gap-3">
          {!isReady ? null : user ? (
            <>
              <span className="hidden text-xs text-zinc-400 sm:inline">{user.email}</span>
              <Link
                href="/billing"
                className="rounded-md border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-sm font-medium text-zinc-200 transition-colors hover:bg-zinc-800"
              >
                Account
              </Link>
              <button
                type="button"
                onClick={() => void logout()}
                className="rounded-md border border-zinc-800 bg-zinc-950 px-3.5 py-2 text-sm font-medium text-zinc-400 transition-colors hover:text-white"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-md px-3.5 py-2 text-sm font-medium text-zinc-300 transition-colors hover:text-white"
              >
                Sign In
              </Link>
              <Link
                href="/signup"
                className="rounded-md bg-sky-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-sky-400"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
