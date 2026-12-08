"use client";

import Image from 'next/image';
import Link from 'next/link';
import { Check, ChevronRight, Mic, Radio, Shield, Smartphone, UserCog } from 'lucide-react';

import { useAuth } from '@/components/AuthProvider';
import { Navbar } from '@/components/Navbar';
import { usePlans } from '@/hooks/useBilling';

export default function Home() {
  const { user } = useAuth();
  const { data: plans, isLoading: isLoadingPlans } = usePlans();

  const iosUrl = process.env.NEXT_PUBLIC_IOS_APP_URL || '';
  const androidUrl = process.env.NEXT_PUBLIC_ANDROID_APP_URL || '';

  return (
    <div className="flex min-h-screen flex-col bg-zinc-950 text-zinc-100">
      <Navbar transparent />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative flex min-h-[640px] w-full items-center overflow-hidden pt-28 pb-36 sm:min-h-[700px] sm:pt-32 sm:pb-44">
          <Image
            src="/landing/hero-bg.png"
            alt="Starry night sky with a person imagining a voice call"
            fill
            priority
            sizes="100vw"
            className="object-cover object-[72%_center] md:object-center"
          />

          {/* Left-side contrast & edge-blending gradients */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-zinc-950/90 via-zinc-950/55 to-zinc-950/15"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-zinc-950/60 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-zinc-950 via-zinc-950/50 to-transparent"
          />

          <div className="relative z-10 mx-auto w-full max-w-6xl px-6">
            <div className="max-w-xl text-left">
              <div className="mb-6 inline-flex items-center gap-2 rounded-sm border border-sky-400/30 bg-sky-500/15 px-3 py-1 text-xs font-medium text-sky-300 backdrop-blur-sm">
                5 Free Talk Minutes Included on Signup
              </div>

              <h1 className="text-4xl font-medium tracking-tight text-white sm:text-5xl lg:text-6xl lg:leading-[1.12]">
                Create and Call Your{' '}
                <span className="text-sky-400">AI Voice Avatars</span>
              </h1>

              <p className="mt-5 max-w-lg text-base leading-relaxed text-zinc-300 sm:text-lg">
                Build custom personas with configurable voices, tailored instructions, and persistent
                memory. Subscribe on the web, then sign in on the mobile app to start calling.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  href={user ? '/billing' : '/signup'}
                  className="inline-flex items-center justify-center gap-2 rounded-sm bg-sky-500 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-sky-400"
                >
                  {user ? 'Go to Billing' : 'Start Free (5 Mins)'}
                  <ChevronRight className="h-4 w-4" />
                </Link>
                <a
                  href="#download"
                  className="inline-flex items-center justify-center gap-2 rounded-sm border border-zinc-700/80 bg-zinc-900/75 px-6 py-3 text-sm font-medium text-zinc-200 backdrop-blur-sm transition-colors hover:bg-zinc-800/90"
                >
                  <Smartphone className="h-4 w-4" />
                  Download App
                </a>
              </div>
            </div>
          </div>

          {/* Dark curvy wave overlay blending hero into page */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 -bottom-px z-10 w-full overflow-hidden leading-none"
          >
            <svg
              viewBox="0 0 1440 120"
              preserveAspectRatio="none"
              className="block h-16 w-full sm:h-24 md:h-28"
            >
              <path
                d="M0,48 C240,112 480,12 720,56 C960,100 1200,24 1440,68 L1440,120 L0,120 Z"
                fill="#09090b"
                fillOpacity="0.45"
              />
              <path
                d="M0,72 C280,118 540,28 840,74 C1080,110 1280,52 1440,84 L1440,120 L0,120 Z"
                fill="#09090b"
              />
            </svg>
          </div>
        </section>

        {/* Features */}
        <section className="mx-auto max-w-5xl px-6 py-12">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            <FeatureCard
              icon={<UserCog className="h-5 w-5 text-sky-400" />}
              title="Custom Identities"
              description="Define personality, background, tone, and conversational memory for each persona."
            />
            <FeatureCard
              icon={<Mic className="h-5 w-5 text-sky-400" />}
              title="Configurable Voices"
              description="Choose from realistic preset voices or unlock voice cloning on Premium plans."
            />
            <FeatureCard
              icon={<Radio className="h-5 w-5 text-sky-400" />}
              title="Live Voice Calls"
              description="Initiate real-time voice calls in the mobile app with low-latency responses."
            />
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="mx-auto max-w-6xl px-6 py-20">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-semibold tracking-tight text-white">
              Simple USD Pricing
            </h2>
            <p className="mt-3 text-sm text-zinc-400">
              Start free with 5 talk minutes (1 credit = 1 min). Upgrade on the web anytime.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {/* Free Tier Card */}
            <div className="flex flex-col rounded-lg border border-zinc-800 bg-zinc-900/70 p-6">
              <h3 className="text-lg font-medium text-white">Free Tier</h3>
              <p className="mt-1 text-sm text-zinc-400">Try Proxy Personas before upgrading</p>
              <div className="my-5">
                <span className="text-3xl font-semibold text-white">$0</span>
                <span className="ml-1 text-xs text-zinc-400">USD</span>
              </div>
              <ul className="mb-6 flex-1 space-y-3 text-sm text-zinc-300">
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-sky-400" />
                  <span>5 mins live video calling (5 credits)</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-sky-400" />
                  <span>Unlimited calls (up to minute balance)</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-sky-400" />
                  <span>Up to 1 custom AI character</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-sky-400" />
                  <span>Preset voices &amp; memory</span>
                </li>
              </ul>
              <Link
                href={user ? '/welcome' : '/signup?plan=free'}
                className="block w-full rounded-md border border-zinc-700 bg-zinc-800 px-4 py-2.5 text-center text-sm font-medium text-white transition-colors hover:bg-zinc-700"
              >
                {user ? 'Open App Handoff' : 'Start Free'}
              </Link>
            </div>

            {isLoadingPlans ? (
              <div className="col-span-full py-8 text-center text-sm text-zinc-400 lg:col-span-3">
                Loading plans...
              </div>
            ) : (
              plans?.map((plan) => {
                const targetHref = user
                  ? `/billing?plan=${encodeURIComponent(plan.code)}`
                  : `/signup?plan=${encodeURIComponent(plan.code)}`;

                return (
                  <div
                    key={plan.id}
                    className="flex flex-col rounded-lg border border-zinc-800 bg-zinc-900 p-6"
                  >
                    <h3 className="text-lg font-medium text-white">{plan.name}</h3>
                    <p className="mt-1 text-sm text-zinc-400">
                      {plan.description || 'Monthly persona plan'}
                    </p>
                    <div className="my-5">
                      <span className="text-3xl font-semibold text-white">
                        {plan.type === 'custom' ? 'Custom' : `$${(plan.priceCents / 100).toFixed(plan.priceCents % 100 === 0 ? 0 : 2)}`}
                      </span>
                      {plan.type !== 'custom' ? (
                        <span className="ml-1 text-xs text-zinc-400">USD / month</span>
                      ) : null}
                    </div>
                    <ul className="mb-6 flex-1 space-y-3 text-sm text-zinc-300">
                      <li className="flex items-center gap-2.5">
                        <Check className="h-4 w-4 shrink-0 text-sky-400" />
                        <span>
                          {plan.type === 'custom'
                            ? `${plan.creditsGranted}+ mins live video calling`
                            : `${plan.creditsGranted} mins live video calling / month`}
                        </span>
                      </li>
                      <li className="flex items-center gap-2.5">
                        <Check className="h-4 w-4 shrink-0 text-sky-400" />
                        <span>Unlimited calls (up to minute balance)</span>
                      </li>
                      {plan.features?.max_avatars !== undefined ? (
                        <li className="flex items-center gap-2.5">
                          <Check className="h-4 w-4 shrink-0 text-sky-400" />
                          <span>
                            {plan.features.max_avatars === -1
                              ? 'Unlimited custom AI characters'
                              : `Up to ${plan.features.max_avatars} custom AI characters`}
                          </span>
                        </li>
                      ) : null}
                      <li className="flex items-center gap-2.5">
                        <Check className="h-4 w-4 shrink-0 text-sky-400" />
                        <span>
                          {plan.features?.voice_clone_enabled
                            ? 'Custom voice cloning included'
                            : 'Preset voices included'}
                        </span>
                      </li>
                      <li className="flex items-center gap-2.5">
                        <Check className="h-4 w-4 shrink-0 text-sky-400" />
                        <span>Long-term conversation memory</span>
                      </li>
                    </ul>
                    <Link
                      href={targetHref}
                      className="block w-full rounded-md bg-white px-4 py-2.5 text-center text-sm font-medium text-zinc-950 transition-colors hover:bg-zinc-200"
                    >
                      {plan.type === 'custom' ? 'Contact Sales' : `Choose ${plan.name}`}
                    </Link>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Download App */}
        <section id="download" className="mx-auto max-w-4xl px-6 pb-24">
          <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-8 text-center">
            <h2 className="text-2xl font-semibold text-white">Use Proxy Personas on Mobile</h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-zinc-400">
              Sign up and manage your plan here on the web, then sign in on our iOS or Android app
              using the same email or Google account.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {iosUrl ? (
                <a
                  href={iosUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-md border border-zinc-700 bg-zinc-800 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700"
                >
                  Download for iOS
                </a>
              ) : (
                <span className="rounded-md border border-zinc-800 bg-zinc-950 px-5 py-2.5 text-sm text-zinc-500">
                  iOS App Store — Coming Soon
                </span>
              )}

              {androidUrl ? (
                <a
                  href={androidUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-md border border-zinc-700 bg-zinc-800 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700"
                >
                  Download for Android
                </a>
              ) : (
                <span className="rounded-md border border-zinc-800 bg-zinc-950 px-5 py-2.5 text-sm text-zinc-500">
                  Google Play Store — Coming Soon
                </span>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-zinc-800 px-6 py-8 text-center text-xs text-zinc-500">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-zinc-400" />
            <span>Privacy First. Your personas are securely stored.</span>
          </div>
          <div className="flex items-center gap-5">
            <Link href="/delete-account" className="hover:text-zinc-300">
              Account Deletion
            </Link>
            <Link href="/privacy" className="hover:text-zinc-300">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-zinc-300">
              Terms of Service
            </Link>
          </div>
          <span>© {new Date().getFullYear()} Proxy Personas</span>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-6">
      <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-md bg-sky-500/10">
        {icon}
      </div>
      <h3 className="text-base font-medium text-white">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-zinc-400">{description}</p>
    </div>
  );
}
