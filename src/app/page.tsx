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
  bottlesSold: 286,
  fundRaised: 67800,
  fundGoal: 100000,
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
    <main>
      <section className="poster">
        <Image
          className="posterImage"
          src="/perfume-campaign-banner20.jpg"
          alt="Athher Perfume Challenge campaign poster, December 5 to December 20, 2026"
          fill
          priority
          sizes="(min-width: 760px) 760px, 100vw"
        />
      </section>

      <section className="sheet">
        <section className="registrationCard" aria-label="Challenge count">
          <span>Challenge accepted so far</span>
          <div>
            <UsersThree size={38} weight="light" />
            <strong aria-label={`${campaign.acceptedCount} supporters`}>
              <CountUp value={campaign.acceptedCount} />
            </strong>
          </div>
          <small>People supporting the fundraiser</small>
        </section>

        <section className="leaderboard" aria-labelledby="leaders-title">
          <div className="listTitle">
            <div>
              <span>CAMPAIGN LEADERS</span>
              <h2 id="leaders-title">Top teams</h2>
            </div>
            <Trophy size={34} weight="duotone" />
          </div>
          <div className="leaderList">
            {campaign.topTeams.map((team, index) => (
              <article className="leader" key={team.name}>
                <span className="rank">{index + 1}</span>
                <div>
                  <strong>{team.name}</strong>
                  <small>Challenge supporters</small>
                </div>
                <span className="score" aria-label={`${team.count} supporters`}>
                  <UsersThree weight="light" />
                  <CountUp value={team.count} duration={900 + index * 180} />
                </span>
              </article>
            ))}
          </div>
        </section>

        <section id="join" className="joinCard">
          <div className="joinTitle">
            <span>
              <CheckCircle weight="fill" />
            </span>
            <div>
              <small>HOW IT WORKS</small>
              <h2>Take the Athher challenge</h2>
            </div>
          </div>
          <ol>
            <li>
              <span>1</span>
              <div>
                <strong>Get your Athher</strong>
                <small>
                  Purchase a bottle through the Pandikkad Panchayath MSF
                  Committee.
                </small>
              </div>
            </li>
            <li>
              <span>2</span>
              <div>
                <strong>Challenge your circle</strong>
                <small>
                  Invite friends and family to support the campaign.
                </small>
              </div>
            </li>
            <li>
              <span>3</span>
              <div>
                <strong>Grow the impact</strong>
                <small>
                  Every bottle contributes directly to the fundraising goal.
                </small>
              </div>
            </li>
          </ol>
          <button onClick={shareCampaign}>
            <ShareNetwork weight="bold" /> Share campaign
          </button>
        </section>
      </section>
    </main>
  );
}
