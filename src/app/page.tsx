"use client";

import Image from "next/image";
import {
  ChartLineUp,
  CheckCircle,
  CurrencyInr,
  HandHeart,
  Package,
  ShareNetwork,
  Target,
  Trophy,
  UsersThree,
} from "@phosphor-icons/react";
import { useState } from "react";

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

const money = new Intl.NumberFormat("en-IN").format;

export default function Home() {
  const [notice, setNotice] = useState("");
  const progress = Math.min(100, Math.round((campaign.fundRaised / campaign.fundGoal) * 100));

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
          src="/perfume-campaign-banner.jpg"
          alt="Athher Perfume Challenge campaign poster, December 5 to December 20, 2026"
          fill
          priority
          sizes="(min-width: 760px) 760px, 100vw"
        />
      </section>

      <section className="sheet">
        <article className="featureCard">
          <div className="featureCopy">
            <span>ACCEPT THE CHALLENGE</span>
            <h2>Wear the<br />change.</h2>
            <p>Buy Athher. Challenge your friends. Support our community projects.</p>
          </div>
          <div className="bottleCrop"><Image src="/perfume-hero-green.png" alt="Green Athher campaign perfume" fill sizes="50vw" /></div>
          <a href="#join">Join now</a>
        </article>

        <section className="registrationCard" aria-label="Challenge count">
          <span>Challenge accepted so far</span>
          <div><UsersThree size={38} weight="light" /><strong>{campaign.acceptedCount}</strong></div>
          <small>People supporting the fundraiser</small>
        </section>

        <section className="fundCard" aria-label="Fundraising progress">
          <div className="fundHead">
            <span className="fundIcon"><HandHeart weight="duotone" /></span>
            <div><small>FUND RAISED SO FAR</small><strong><CurrencyInr weight="bold" />{money(campaign.fundRaised)}</strong></div>
            <span className="percent">{progress}%</span>
          </div>
          <div className="progressTrack" aria-label={`${progress}% of fundraising goal reached`}><span style={{ width: `${progress}%` }} /></div>
          <div className="goalRow"><span><Target /> Goal: ₹{money(campaign.fundGoal)}</span><span><Package /> {campaign.bottlesSold} bottles sold</span></div>
        </section>

        <section className="leaderboard" aria-labelledby="leaders-title">
          <div className="listTitle">
            <div><span>CAMPAIGN LEADERS</span><h2 id="leaders-title">Top teams</h2></div>
            <Trophy size={34} weight="duotone" />
          </div>
          <div className="leaderList">
            {campaign.topTeams.map((team, index) => (
              <article className="leader" key={team.name}>
                <span className="rank">{index + 1}</span>
                <div><strong>{team.name}</strong><small>Challenge supporters</small></div>
                <span className="score"><UsersThree weight="light" />{team.count}</span>
              </article>
            ))}
          </div>
        </section>

        <section id="join" className="joinCard">
          <div className="joinTitle"><span><CheckCircle weight="fill" /></span><div><small>HOW IT WORKS</small><h2>Take the Athher challenge</h2></div></div>
          <ol>
            <li><span>1</span><div><strong>Get your Athher</strong><small>Purchase a bottle through the Pandikkad Panchayath MSF Committee.</small></div></li>
            <li><span>2</span><div><strong>Challenge your circle</strong><small>Invite friends and family to support the campaign.</small></div></li>
            <li><span>3</span><div><strong>Grow the impact</strong><small>Every bottle contributes directly to the fundraising goal.</small></div></li>
          </ol>
          <button onClick={shareCampaign}><ShareNetwork weight="bold" /> Share campaign</button>
        </section>

        <div className="impactNote"><ChartLineUp weight="duotone" /><p><strong>Every purchase matters.</strong><br />Campaign totals can be updated as new sales are confirmed.</p></div>
      </section>

      <div className="stickyBar"><a href="#join">Accept Athher Challenge</a></div>
      <div className={`toast ${notice ? "show" : ""}`} role="status">{notice}</div>
    </main>
  );
}
