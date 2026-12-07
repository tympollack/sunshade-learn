import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Building2,
  CheckCircle2,
  Cpu,
  FileCheck,
  Layers,
  Lock,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { SiteFooter } from '@digitalcanopy/ui/footer';
import { getHubLoginUrl } from '../lib/supabase';

const INDUSTRIAL_ITEMS = [
  'Heavy backpacks packed with rote memorization and rapidly decaying facts.',
  'A–F letter grades that reward short-term cramming and punish experimentation.',
  'Walled-garden school portals that delete your portfolio the day you graduate—while mining student data to offset cloud software bills.',
];

const VISION_CARDS = [
  {
    step: '01',
    title: 'Any Source, One Living Record',
    accent: 'burnt' as const,
    icon: Layers,
    body: (
      <>
        Don&apos;t wait for a district to approve a textbook. Pull from OpenStax, freeCodeCamp, trade
        manuals, books, or printable{' '}
        <code className="font-mono text-xs text-crisp bg-[#1a1816] px-1.5 py-0.5 rounded border border-[#262422]">
          sunshade-docs
        </code>{' '}
        Living Binder packets—and bring your own verifiable credentials (Open Badges 3.0, issuer
        links, or private document hashes) into one unified timeline.
      </>
    ),
  },
  {
    step: '02',
    title: 'Infinite Patience, Zero Surveillance',
    accent: 'cyanic' as const,
    icon: Cpu,
    body: (
      <>
        Use private, ephemeral AI Socratic checks to talk through tough concepts and spot blind
        spots at your own pace. Raw prompts and transcripts are discarded immediately—never saved to
        cloud databases or sold to ad networks.
      </>
    ),
  },
  {
    step: '03',
    title: 'Online-First, Physical When Ready',
    accent: 'burnt' as const,
    icon: Building2,
    body: (
      <>
        Anyone of any age can start online today with zero seat limits. Where local learner
        clusters hit critical mass, communities can charter physical{' '}
        <span className="text-crisp font-medium">&ldquo;Social Gymnasiums&rdquo;</span>—built around
        modular LearnStations, peer audits, and hands-on workshops where students build real
        projects together.
      </>
    ),
  },
];

const CULTIVATION_STAGES = [
  {
    num: '1',
    title: 'Seeded',
    accent: 'burnt' as const,
    description: (
      <>
        Bookmark any book, course, article, repo, or printed{' '}
        <code className="font-mono text-[11px] text-crisp bg-[#1a1816] px-1 py-0.5 rounded border border-[#262422]">
          sunshade-docs
        </code>{' '}
        QR packet into a focused learning domain.
      </>
    ),
  },
  {
    num: '2',
    title: 'Studied',
    accent: 'cyanic' as const,
    description:
      'Prove active comprehension by writing 3–5 plain-language takeaways or open questions in your own words. No passive skimming.',
  },
  {
    num: '3',
    title: 'Applied',
    accent: 'burnt' as const,
    description:
      'Attach real-world proof—a deployed build, code commit, lab notes, physical prototype photo, or verified external certificate.',
  },
  {
    num: '4',
    title: 'Cultivated',
    accent: 'cyanic' as const,
    description:
      'Lock in durable mastery through an ephemeral Socratic conversation check or a single-use Peer/Mentor sign-off link.',
  },
];

const SOVEREIGNTY_PILLARS = [
  {
    title: 'Private by Default',
    accent: 'burnt' as const,
    icon: Lock,
    description:
      'Every learning domain starts private. Zero third-party trackers, zero ad pixels, and zero public minor profiles.',
  },
  {
    title: 'Ephemeral AI Coaching',
    accent: 'cyanic' as const,
    icon: ShieldCheck,
    description:
      'Socratic checks run in memory and discard raw transcripts immediately—keeping only your proficiency milestone.',
  },
  {
    title: 'Portable Digital Backpack',
    accent: 'burnt' as const,
    icon: FileCheck,
    description:
      'Export your complete hash-chained JSON archive or a clean, print-ready portfolio for a physical binder anytime—or permanently delete your hosted copy in one click.',
  },
];

export const UnauthenticatedLanding: React.FC = () => {
  const loginUrl = getHubLoginUrl();

  return (
    <div className="min-h-screen bg-[#0c0a09] text-[#f9f9f9] flex flex-col justify-between selection:bg-burnt/30 selection:text-burnt">
      {/* Top Banner / Nav */}
      <header className="border-b border-[#262422] bg-[#141211]/90 backdrop-blur-md px-4 sm:px-6 py-3.5">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-3 min-w-0">
            <div className="w-9 h-9 shrink-0 rounded-lg bg-burnt/15 border border-burnt/40 flex items-center justify-center text-burnt shadow-sm shadow-burnt/20">
              <BookOpen className="w-5 h-5 text-burnt" aria-hidden="true" />
            </div>
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <span className="font-bold text-base tracking-tight text-crisp">
                Blueprint Academy
              </span>
              <span className="hidden sm:inline-flex px-1.5 py-0.5 text-[10px] font-mono uppercase bg-cyanic/10 text-cyanic border border-cyanic/30 rounded whitespace-nowrap">
                Proof-of-Cultivation
              </span>
            </div>
          </div>

          <a
            href={loginUrl}
            target="_self"
            className="min-h-[36px] px-3.5 sm:px-4 py-2 text-xs font-semibold bg-burnt hover:bg-burnt-light text-charcoal-950 rounded-lg transition-all inline-flex items-center justify-center space-x-1.5 shadow-md shadow-burnt/25 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-burnt-light"
          >
            <span>Sign in via SunShade Hub</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </a>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-20">
        {/* Section 1 — Hero (Plain-Language Hook) */}
        <section className="flex flex-col items-center text-center">
          <div className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 px-3.5 py-1.5 rounded-full bg-[#1a1816] border border-[#262422] text-[11px] font-mono tracking-wide text-crisp mb-8">
            <span className="w-2 h-2 rounded-full bg-cyanic animate-pulse shrink-0" aria-hidden="true" />
            <span>BLUEPRINT ACADEMY • OPEN TO ALL AGES • ZERO VANITY STREAKS</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-crisp max-w-3xl leading-[1.15]">
            Keep what you learn.{' '}
            <span className="text-burnt-light">Prove what you build.</span>
          </h1>

          <p className="mt-6 text-base sm:text-lg text-subtle max-w-2xl leading-relaxed">
            Traditional schools flatten years of growth into letter grades and lock your work inside
            district portals. Blueprint Academy is an open, lifelong learning network where anyone
            can track real mastery across books, courses, and hands-on projects—without tuition
            walls or data harvesting.
          </p>

          <div className="mt-9 w-full sm:w-auto flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5">
            <a
              href={loginUrl}
              target="_self"
              className="min-h-[44px] px-6 py-3 text-sm font-bold bg-burnt hover:bg-burnt-light text-charcoal-950 rounded-xl transition-all inline-flex items-center justify-center space-x-2 shadow-lg shadow-burnt/20 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-burnt-light"
            >
              <span>Sign in via SunShade Hub</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </a>
            <a
              href="https://www.sunshade.icu"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] px-6 py-3 text-sm font-semibold text-crisp hover:text-white bg-[#141211] hover:bg-[#1a1816] border border-[#262422] hover:border-[#383532] rounded-xl transition-all inline-flex items-center justify-center whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyanic"
            >
              Explore The Digital Canopy
            </a>
          </div>
        </section>

        {/* Section 2 — The Shift: Why Education Needs a Redesign */}
        <section aria-labelledby="shift-heading" className="space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <p className="text-xs font-mono uppercase tracking-wider text-burnt">
              Why Education Needs a Redesign
            </p>
            <h2 id="shift-heading" className="text-2xl sm:text-3xl font-bold text-crisp">
              From short-term cramming to lifelong proof
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Industrial Model */}
            <div className="p-6 rounded-2xl bg-[#141211] border border-[#262422] space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-lg font-bold text-crisp">
                  The Industrial Model{' '}
                  <span className="text-subtle font-normal">(What&apos;s Broken)</span>
                </h3>
              </div>
              <ul className="space-y-3.5">
                {INDUSTRIAL_ITEMS.map((point) => (
                  <li key={point} className="flex items-start space-x-3 text-sm text-subtle leading-relaxed">
                    <XCircle className="w-4 h-4 text-burnt-light shrink-0 mt-1" aria-hidden="true" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Blueprint Model */}
            <div className="p-6 rounded-2xl bg-[#141211] border border-cyanic/30 space-y-4 shadow-lg shadow-cyanic/5">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-lg font-bold text-crisp">
                  The Blueprint Model{' '}
                  <span className="text-cyanic font-normal">(Built for Builders)</span>
                </h3>
              </div>
              <ul className="space-y-3.5 text-sm text-subtle leading-relaxed">
                <li className="flex items-start space-x-3">
                  <CheckCircle2 className="w-4 h-4 text-cyanic shrink-0 mt-1" aria-hidden="true" />
                  <span>
                    A lean <strong className="text-crisp font-semibold">Core</strong> focused on
                    critical thinking, clear communication, and systems problem-solving—paired with
                    an open <strong className="text-crisp font-semibold">Elective Library</strong>{' '}
                    driven by your actual goals.
                  </span>
                </li>
                <li className="flex items-start space-x-3">
                  <CheckCircle2 className="w-4 h-4 text-cyanic shrink-0 mt-1" aria-hidden="true" />
                  <span>
                    A continuous, skill-bound trajectory showing how your capabilities grow over
                    time.
                  </span>
                </li>
                <li className="flex items-start space-x-3">
                  <CheckCircle2 className="w-4 h-4 text-cyanic shrink-0 mt-1" aria-hidden="true" />
                  <span>
                    One permanent{' '}
                    <strong className="text-crisp font-semibold">Digital Backpack</strong> you own
                    for life, free of ads, tracking pixels, or institutional lock-in.
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* Section 3 — What the Redesign Looks Like (Online Now -> Physical When Ready) */}
        <section aria-labelledby="vision-heading" className="space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <p className="text-xs font-mono uppercase tracking-wider text-cyanic">
              What the Redesign Looks Like
            </p>
            <h2 id="vision-heading" className="text-2xl sm:text-3xl font-bold text-crisp">
              Online today. Physical campuses when communities are ready.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {VISION_CARDS.map((card) => {
              const Icon = card.icon;
              const isBurnt = card.accent === 'burnt';
              return (
                <article
                  key={card.step}
                  className="p-6 rounded-2xl bg-[#141211] border border-[#262422] flex flex-col space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <div
                      className={
                        isBurnt
                          ? 'w-10 h-10 rounded-xl bg-burnt/15 border border-burnt/30 text-burnt flex items-center justify-center'
                          : 'w-10 h-10 rounded-xl bg-cyanic/15 border border-cyanic/30 text-cyanic flex items-center justify-center'
                      }
                    >
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <span
                      className={
                        isBurnt
                          ? 'font-mono text-xs font-bold text-burnt-light'
                          : 'font-mono text-xs font-bold text-cyanic'
                      }
                    >
                      {card.step}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-crisp">
                    {card.step}. {card.title}
                  </h3>
                  <p className="text-sm text-subtle leading-relaxed">{card.body}</p>
                </article>
              );
            })}
          </div>
        </section>

        {/* Section 4 — How It Works Today: The 4-Stage Proof-of-Cultivation Loop */}
        <section aria-labelledby="loop-heading" className="space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <p className="text-xs font-mono uppercase tracking-wider text-burnt">
              How It Works Today
            </p>
            <h2 id="loop-heading" className="text-2xl sm:text-3xl font-bold text-crisp">
              The 4-Stage Proof-of-Cultivation Loop
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {CULTIVATION_STAGES.map((stage) => {
              const isBurnt = stage.accent === 'burnt';
              return (
                <div
                  key={stage.num}
                  className="p-5 rounded-xl bg-[#141211] border border-[#262422] flex flex-col"
                >
                  <div
                    className={
                      isBurnt
                        ? 'w-7 h-7 rounded-lg bg-burnt/15 border border-burnt/30 text-burnt-light flex items-center justify-center text-xs font-mono font-bold mb-3'
                        : 'w-7 h-7 rounded-lg bg-cyanic/15 border border-cyanic/30 text-cyanic flex items-center justify-center text-xs font-mono font-bold mb-3'
                    }
                  >
                    {stage.num}
                  </div>
                  <h3 className="font-bold text-sm text-crisp">{stage.title}</h3>
                  <p className="text-xs text-subtle mt-2 leading-relaxed">{stage.description}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Section 5 — Built for Sovereignty (3-Column Trust Strip) */}
        <section aria-labelledby="sovereignty-heading" className="border-t border-[#262422] pt-12 space-y-6">
          <div className="text-center max-w-2xl mx-auto">
            <h2 id="sovereignty-heading" className="text-xs font-mono uppercase tracking-wider text-cyanic">
              Built for Sovereignty
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {SOVEREIGNTY_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              const isBurnt = pillar.accent === 'burnt';
              return (
                <div key={pillar.title} className="flex items-start space-x-3">
                  <Icon
                    className={
                      isBurnt
                        ? 'w-5 h-5 text-burnt shrink-0 mt-0.5'
                        : 'w-5 h-5 text-cyanic shrink-0 mt-0.5'
                    }
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="text-xs font-bold text-crisp uppercase font-mono tracking-wider">
                      {pillar.title}
                    </h3>
                    <p className="text-xs text-subtle mt-1.5 leading-relaxed">
                      {pillar.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Shared Ecosystem Footer */}
      <SiteFooter
        currentOrigin="https://learn.sunshade.icu"
        disclosureNote="Blueprint Academy Proof-of-Cultivation. Private by default."
      />
    </div>
  );
};
