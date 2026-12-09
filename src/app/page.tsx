"use client";

import Image from "next/image";
import {
  CheckCircle,
  FacebookLogo,
  InstagramLogo,
  ShareNetwork,
  Trophy,
  UsersThree,
} from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import { useGetPublicUnitsQuery, useGetStatsQuery } from "@/lib/api";
import Skeleton from "@/components/Skeleton";
import CountUp from "@/components/CountUp";
import SocialWaveCreator from "@/components/SocialWaveCreator";

const groupThemes = {
  wing: {
    card: "border-[#f0c6d5] bg-[linear-gradient(105deg,#fff1f6,#ffffff)] shadow-[0_7px_17px_rgba(172,57,100,0.11)]",
    badge: "bg-[#c53d70] text-white",
    label: "text-[#b93064]",
    count: "bg-[linear-gradient(110deg,#a9295d,#d5537d)]",
  },
  unit: {
    card: "border-[#92d6d6] bg-[linear-gradient(105deg,#e7f9f8,#ffffff)] shadow-[0_7px_17px_rgba(32,128,137,0.12)]",
    badge: "bg-[#168b91] text-white",
    label: "text-[#117b83]",
    count: "bg-[linear-gradient(110deg,#0e6974,#278d96)]",
  },
};

const rankBadgeStyles = [
  "bg-[#c58d16] text-white",
  "bg-[#8798a7] text-white",
  "bg-[#b97950] text-white",
];

const rankCardStyles = [
  "border-[#e8d698] bg-[linear-gradient(105deg,#fff7dd,#fffdf5_70%,#ffffff)] shadow-[0_7px_17px_rgba(171,125,28,0.13)]",
  "border-[#cedbe2] bg-[linear-gradient(105deg,#eaf2f5,#f8fbfc_70%,#ffffff)] shadow-[0_7px_17px_rgba(105,130,145,0.12)]",
  "border-[#e2c6b2] bg-[linear-gradient(105deg,#fff0e7,#fff9f5_70%,#ffffff)] shadow-[0_7px_17px_rgba(159,103,69,0.12)]",
];

const rankCountStyles = [
  "bg-[linear-gradient(110deg,#bd891b,#e4b847)]",
  "bg-[linear-gradient(110deg,#7893a1,#a4bac7)]",
  "bg-[linear-gradient(110deg,#af704d,#d49b74)]",
];


export default function Home() {
  const [notice, setNotice] = useState("");
  const [localUpdateTime, setLocalUpdateTime] = useState("");
  const { data: campaign, isLoading: statsLoading, isError: statsError } = useGetStatsQuery();
  const { data: units = [], isLoading: unitsLoading, isError: unitsError } = useGetPublicUnitsQuery();
  const rankedUnits = [...units].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  const [visibleCount, setVisibleCount] = useState(5);
  const loadMoreRef = useRef<HTMLDivElement>(null);
  const hasMoreUnits = visibleCount < rankedUnits.length;

  useEffect(() => {
    if (!campaign?.lastUpdatedAt) {
      setLocalUpdateTime("");
      return;
    }
    const updatedAt = new Date(campaign.lastUpdatedAt);
    setLocalUpdateTime(Number.isNaN(updatedAt.getTime()) ? "" : new Intl.DateTimeFormat(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).format(updatedAt));
  }, [campaign?.lastUpdatedAt]);

  useEffect(() => {
    if (!hasMoreUnits || !loadMoreRef.current || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        observer.disconnect();
        setVisibleCount((count) => Math.min(count + 5, rankedUnits.length));
      }
    }, { rootMargin: "0px 0px 100px 0px" });
    observer.observe(loadMoreRef.current);
    return () => observer.disconnect();
  }, [hasMoreUnits, visibleCount, rankedUnits.length]);

  async function shareCampaign() {
    const shareData = {
      title: "Attar Perfume Challenge",
      text: "Support the Attar Perfume Challenge by Pandikkad Panchayath MSF Committee.",
      url: window.location.href,
    };

    try {
      if (navigator.share) await navigator.share(shareData);
      else {
        await navigator.clipboard.writeText(window.location.href);
        setNotice("Campaign link copied");
        window.setTimeout(() => setNotice(""), 2600);
      }
    } catch {
      // Closing the native share sheet is not an error that needs to be shown.
    }
  }

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,#eef3fb_0%,#f8edf3_52%,#fff5f2_100%)] font-sans text-[#52263a]">
      <section className="relative mx-auto aspect-[4/3] w-full max-w-[760px] bg-[#fdf9f6]">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute inset-y-0 left-1/2 aspect-[1523/1033] h-full -translate-x-1/2">
            <Image
              className="object-cover"
              src="/attar-banner-background.webp"
              alt="Attar Perfume Challenge campaign poster, December 5 to December 20, 2026"
              fill
              priority
              sizes="(min-width: 760px) 840px, 111vw"
            />
            <span aria-hidden="true" className="attar-bottle attar-bottle-left absolute left-[9%] top-[46%] aspect-[1012/1554] w-[15%]">
              <Image src="/attar-bottle-left.webp" alt="" fill priority sizes="(min-width: 760px) 126px, 17vw" />
            </span>
            <span aria-hidden="true" className="attar-bottle attar-bottle-right absolute left-[79%] top-[40%] aspect-[887/1774] w-[15%]">
              <Image src="/attar-bottle-right.webp" alt="" fill priority sizes="(min-width: 760px) 126px, 17vw" />
            </span>
          </div>
        </div>
        <div className="absolute -bottom-9 left-1/2 z-20 flex w-[88%] max-w-[340px] -translate-x-1/2 items-center justify-center gap-3 rounded-[22px] shadow-2xs  bg-[#fff0e9] px-4 py-2.5 text-[#216d55] ">
          <span className="text-[29px] font-extrabold leading-none tracking-[-0.08em]">msf</span>
          <span aria-hidden="true" className="h-8 w-px rotate-[16deg] bg-[#e68da0]" />
          <strong className="text-[11px] font-bold leading-[1.25] tracking-[0.01em] sm:text-xs">
            Pandikkad Panchayath<br />Committee
          </strong>
        </div>
      </section>

      <section className="relative z-10 mx-auto -mt-[34px] w-full max-w-[760px] rounded-t-[38px] bg-[#fffaf9] px-[22px] pt-16 pb-6 shadow-[0_-8px_30px_rgba(130,58,91,0.12)] md:-mt-[46px] md:px-[30px] max-[390px]:px-4">
        <section
          className="my-[22px] rounded-[25px] bg-[linear-gradient(105deg,#e84f73,#f45f83_48%,#f58a7d)] px-5 pt-[23px] pb-[18px] text-center text-white shadow-[0_13px_26px_rgba(216,70,111,0.24)]"
          aria-label="Challenge count"
        >
          <span className="text-[17px] font-medium">
            Challenge accepted so far
          </span>
          <div className="mt-0.5 flex items-center justify-center gap-2.5">
            <UsersThree size={38} weight="light" />
            <strong
              className="text-[43px] leading-[1.15]"
              aria-busy={statsLoading}
              aria-label={campaign ? `${campaign.acceptedCount} supporters` : statsLoading ? "Loading supporter count" : "Supporter count unavailable"}
            >
              {campaign || statsLoading ? <CountUp value={campaign?.acceptedCount ?? 0} /> : "—"}
            </strong>
          </div>
          <small className="text-[13px] tracking-[0.04em] opacity-85">
            People supporting the Challenge
          </small>
          {campaign && (localUpdateTime || !campaign.lastUpdatedAt) && <p className="mt-2 text-xs text-white/90">
            {localUpdateTime && campaign.lastUpdatedAt ? <>
              Last updated: <time dateTime={campaign.lastUpdatedAt}>{localUpdateTime}</time>
            </> : "No count updates recorded yet"}
          </p>}
          {statsError && <p className="mt-2 text-xs">Live count is temporarily unavailable.</p>}
        </section>

        <section data-aos="fade-up" className="pt-3" aria-labelledby="leaders-title">
          <div className="mb-[10px] flex items-end justify-between gap-3 px-[3px]">
            <div className="min-w-0">
              <span className="text-xs font-extrabold tracking-[0.13em] text-[#42aeba]">
                CAMPAIGN GROUPS
              </span>
              <h2
                className="mt-1.5 text-2xl font-bold leading-[1.2] tracking-[-0.03em]"
                id="leaders-title"
              >
                Units &amp; wing committees
              </h2>
            </div>
            <Trophy className="shrink-0 text-[#42aeba]" size={34} weight="duotone" />
          </div>

          <div className="mb-4 flex flex-wrap gap-3 px-[3px] text-xs font-semibold">
            <span className="flex items-center gap-1.5 text-[#117b83]"><span className="size-2.5 rounded-full bg-[#168b91]" aria-hidden="true" /> Units</span>
            <span className="flex items-center gap-1.5 text-[#b93064]"><span className="size-2.5 rounded-full bg-[#c53d70]" aria-hidden="true" /> Wing committees</span>
          </div>

          <div className="grid gap-3">
            {unitsLoading && Array.from({ length: 3 }, (_, index) => (
              <div key={index} className="grid min-h-[82px] grid-cols-[43px_1fr_112px] items-center rounded-3xl border border-[#f3dde5] bg-white px-3 shadow-[0_7px_17px_rgba(98,48,72,0.08)] max-[390px]:grid-cols-[42px_1fr_96px]" aria-hidden="true">
                <Skeleton className="size-8 rounded-full" />
                <div className="grid gap-2 px-2"><Skeleton className="h-4 w-24" /><Skeleton className="h-3 w-32 max-w-full" /></div>
                <Skeleton className="h-10 w-full" />
              </div>
            ))}
            {rankedUnits.slice(0, visibleCount).map((unit, index) => {
              const theme = unit.iswingcommittee ? groupThemes.wing : groupThemes.unit;
              return (
                <article
                  data-aos="fade-up"
                  data-aos-delay={Math.min(index * 75, 225)}
                  className={`grid min-h-[82px] grid-cols-[43px_minmax(0,1fr)_112px] items-center overflow-hidden rounded-3xl border max-[390px]:grid-cols-[42px_minmax(0,1fr)_96px] ${rankCardStyles[index] ?? theme.card}`}
                  key={unit.name}
                >
                  <span aria-label={`Position ${index + 1}`} className={`ml-2.5 grid size-[34px] place-items-center rounded-full text-xs font-bold ${rankBadgeStyles[index] ?? theme.badge}`}>
                    {index + 1}
                  </span>
                  <div className="min-w-0 pl-2">
                    <strong className="block text-sm leading-snug tracking-[0.03em]" style={{ overflowWrap: "anywhere" }}>{unit.name}</strong>
                    <small className={`text-[10px] font-bold uppercase tracking-[0.06em] ${theme.label}`}>
                      {unit.iswingcommittee ? "Wing committee" : "Unit"}
                    </small>
                  </div>
                  <span
                    className={`flex h-full items-center justify-center gap-[7px] text-lg font-bold text-white max-[390px]:text-base ${rankCountStyles[index] ?? theme.count}`}
                    aria-label={`${unit.count} supporters`}
                  >
                    <UsersThree className="size-6" weight="light" />
                    <CountUp value={unit.count} duration={900 + index * 180} />
                  </span>
                </article>
              );
            })}
            {unitsError && <p role="alert" className="rounded-2xl bg-white p-5 text-sm text-[#8a6f7a]">Unit list is temporarily unavailable.</p>}
            {!unitsLoading && !unitsError && rankedUnits.length === 0 && <p className="rounded-2xl bg-white p-5 text-sm text-[#8a6f7a]">No units or wing committees yet.</p>}
          </div>
          {hasMoreUnits && (
            <div ref={loadMoreRef} className="mt-5 text-center">
              <button type="button" onClick={() => setVisibleCount((count) => Math.min(count + 5, rankedUnits.length))} className="min-h-11 rounded-xl border border-[#e8d4dd] bg-white px-5 text-sm font-bold text-[#52263a] hover:bg-[#fff1f5]">
                Show more groups
              </button>
              <p role="status" className="mt-2 text-xs text-[#8a6f7a]">Showing {Math.min(visibleCount, rankedUnits.length)} of {rankedUnits.length} groups</p>
            </div>
          )}
        </section>

        <section
          data-aos="fade-up"
          id="join"
          className="mt-[30px] scroll-mt-6 rounded-[28px] bg-[linear-gradient(145deg,#236d78,#43aeba_70%,#55bcc3)] px-5 py-6 text-white shadow-[0_14px_30px_rgba(49,139,151,0.23)]"
        >
          <div className="flex items-center gap-[13px]">
            <span className="grid size-12 place-items-center rounded-full bg-white/15 text-[#ffd5df]">
              <CheckCircle className="size-[27px]" weight="fill" />
            </span>
            <div>
              <small className="text-xs font-extrabold tracking-[0.1em] text-[#ffe0b0]">
                HOW IT WORKS
              </small>
              <h2 className="mt-1 text-[23px] font-bold leading-[1.25]">
                Take the Attar challenge
              </h2>
            </div>
          </div>

          <ol className="my-[22px] grid list-none gap-4 p-0">
            {[
              [
                "Get your Attar",
                "Purchase a bottle through the Pandikkad Panchayath MSF Committee.",
              ],
              [
                "Challenge your circle",
                "Invite friends and family to support the campaign.",
              ],
              [
                "Grow the impact",
                "Every bottle contributes directly to the fundraising goal.",
              ],
            ].map(([title, description], index) => (
              <li
                className="grid grid-cols-[36px_1fr] items-start gap-3"
                key={title}
              >
                <span className="grid size-[34px] place-items-center rounded-full bg-[#fff7f4] text-[13px] font-extrabold text-[#d84368]">
                  {index + 1}
                </span>
                <div className="grid gap-[3px]">
                  <strong className="text-[15px]">{title}</strong>
                  <small className="text-[13px] leading-6 text-white/75">
                    {description}
                  </small>
                </div>
              </li>
            ))}
          </ol>

          <button
            className="flex min-h-[55px] w-full cursor-pointer items-center justify-center gap-2 rounded-[18px] border-0 bg-[#fff8f5] text-[15px] font-extrabold text-[#c93f64] shadow-[0_8px_18px_rgba(61,67,95,0.12)] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transform-none"
            onClick={shareCampaign}
          >
            <ShareNetwork className="size-5" weight="bold" /> Share campaign
          </button>
        </section>

        <SocialWaveCreator />

        <footer data-aos="fade-up" className="mt-10 border-t border-[#ead9df] pt-8 text-center">
          <span className="text-3xl font-extrabold leading-none tracking-[-0.08em] text-[#216d55]">msf</span>
          <p className="mt-2 text-sm font-semibold tracking-[0.04em] text-[#52263a]">
            Pandikkad Panchayath Committee
          </p>
          <div className="mt-5 flex items-center justify-center gap-5" aria-label="Social media">
            <a
              href="https://www.instagram.com/msf_pandikkad_panchayath"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-lg text-sm font-medium text-[#bd4566] hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#bd4566]"
            >
              <InstagramLogo size={25} weight="duotone" aria-hidden="true" /> Instagram
            </a>
            <a
              href="https://www.facebook.com/share/1azuf9GftW/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-lg text-sm font-medium text-[#4267a3] hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4267a3]"
            >
              <FacebookLogo size={25} weight="duotone" aria-hidden="true" /> Facebook
            </a>
          </div>
        </footer>
      </section>

      <div
        className={`pointer-events-none fixed bottom-8 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[#52263a] px-[18px] py-3 text-[13px] text-white shadow-lg transition-all ${
          notice
            ? "translate-y-0 opacity-100"
            : "translate-y-6 opacity-0"
        }`}
        role="status"
      >
        {notice}
      </div>
    </main>
  );
}
