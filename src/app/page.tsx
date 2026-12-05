"use client";

import Image from "next/image";
import {
  CheckCircle,
  ShareNetwork,
  Trophy,
  UsersThree,
} from "@phosphor-icons/react";
import { useEffect, useState } from "react";

// Update these values whenever the committee receives new campaign totals.
const campaign = {
  acceptedCount: 339,
  topTeams: [
    { name: "WARD 01", count: 63 },
    { name: "WARD 02", count: 48 },
    { name: "WARD 03", count: 41 },
  ],
};

function CountUp({
  value,
  duration = 1200,
}: {
  value: number;
  duration?: number;
}) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplayValue(value);
      return;
    }

    let animationFrame = 0;
    let startTime: number | undefined;

    const animate = (time: number) => {
      startTime ??= time;
      const progress = Math.min((time - startTime) / duration, 1);
      const easedProgress = 1 - Math.pow(1 - progress, 3);

      setDisplayValue(Math.round(value * easedProgress));

      if (progress < 1) animationFrame = window.requestAnimationFrame(animate);
    };

    animationFrame = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(animationFrame);
  }, [duration, value]);

  return <>{displayValue}</>;
}

export default function Home() {
  const [notice, setNotice] = useState("");

  async function shareCampaign() {
    const shareData = {
      title: "Athher Perfume Challenge",
      text: "Support the Athher Perfume Challenge by Pandikkad Panchayath MSF Committee.",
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
      <section className="relative mx-auto aspect-[4/3] w-full max-w-[760px] overflow-hidden bg-[#fdf9f6]">
        <Image
          className="object-cover object-[center_70%]"
          src="/perfume-campaign-banner20.jpg"
          alt="Athher Perfume Challenge campaign poster, December 5 to December 20, 2026"
          fill
          priority
          sizes="(min-width: 760px) 760px, 100vw"
        />
      </section>

      <section className="relative z-10 mx-auto -mt-[34px] w-full max-w-[760px] rounded-t-[38px] bg-[#fffaf9] px-[22px] pt-6 pb-36 shadow-[0_-8px_30px_rgba(130,58,91,0.12)] md:-mt-[46px] md:px-[30px] max-[390px]:px-4">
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
              aria-label={`${campaign.acceptedCount} supporters`}
            >
              <CountUp value={campaign.acceptedCount} />
            </strong>
          </div>
          <small className="text-[13px] tracking-[0.04em] opacity-85">
            People supporting the fundraiser
          </small>
        </section>

        <section className="pt-7" aria-labelledby="leaders-title">
          <div className="mb-[18px] flex items-end justify-between px-[3px]">
            <div>
              <span className="text-xs font-extrabold tracking-[0.13em] text-[#42aeba]">
                CAMPAIGN LEADERS
              </span>
              <h2
                className="mt-1.5 text-2xl font-bold leading-[1.2] tracking-[-0.03em]"
                id="leaders-title"
              >
                Top teams
              </h2>
            </div>
            <Trophy className="text-[#42aeba]" size={34} weight="duotone" />
          </div>

          <div className="grid gap-3">
            {campaign.topTeams.map((team, index) => (
              <article
                className="grid min-h-[82px] grid-cols-[43px_1fr_112px] items-center overflow-hidden rounded-3xl border border-[#f3dde5] bg-white shadow-[0_7px_17px_rgba(98,48,72,0.08)] max-[390px]:grid-cols-[42px_1fr_96px]"
                key={team.name}
              >
                <span className="ml-2.5 grid size-[34px] place-items-center rounded-full bg-[#fff1cf] text-xs font-bold text-[#9b6c16]">
                  {index + 1}
                </span>
                <div className="grid pl-2">
                  <strong className="text-sm tracking-[0.03em]">
                    {team.name}
                  </strong>
                  <small className="text-[10px] text-[#8a6f7a]">
                    Challenge supporters
                  </small>
                </div>
                <span
                  className="flex h-full items-center justify-center gap-[7px] bg-[linear-gradient(110deg,#359ca9,#56bec5)] text-lg font-bold text-white max-[390px]:text-base"
                  aria-label={`${team.count} supporters`}
                >
                  <UsersThree className="size-6" weight="light" />
                  <CountUp value={team.count} duration={900 + index * 180} />
                </span>
              </article>
            ))}
          </div>
        </section>

        <section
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
                Take the Athher challenge
              </h2>
            </div>
          </div>

          <ol className="my-[22px] grid list-none gap-4 p-0">
            {[
              [
                "Get your Athher",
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

        <div className="mt-12 text-center text-sm font-semibold tracking-[0.08em] text-[#8a6f7a]">
          msf Pandikkad Panchayath Committee
        </div>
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
