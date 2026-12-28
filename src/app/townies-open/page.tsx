import Image from "next/image";
import Link from "next/link";
import RegisterForm from "@/components/townies/RegisterForm";
import SponsorForm from "@/components/townies/SponsorForm";
import {
  TEAM_ENTRY_DOLLARS,
  TOWNIES_COURSE,
  TOWNIES_EDITION,
  TOWNIES_INSTAGRAM_URL,
} from "@/lib/townies";

// Copy follows the Townies brand kit: the tagline whole, "Nashville, Tenn",
// "Townies Open 5" rather than "5th Annual", and plain words about the cause.

export default function TowniesOpenPage() {
  return (
    <>
      <header className="site-header">
        <div className="wrap">
          <a className="logo" href="#top" aria-label="Townies Open, back to top">
            <Image
              src="/townies/townies-open-wordmark-reverse.svg"
              alt="Townies Open"
              width={211}
              height={36}
              priority
            />
          </a>
          <nav aria-label="Sections">
            <a className="tw-label" href="#the-open">The Open</a>
            <a className="tw-label" href="#merch">Merch</a>
            <a className="tw-label" href="#the-cause">The Cause</a>
            <a className="tw-btn tw-btn-primary" href="#register">Register Now</a>
          </nav>
        </div>
      </header>

      <main id="top">
        <section className="hero">
          <div className="wrap">
            <p className="tw-label">The official golf tournament of unofficial golf</p>
            <h1 className="tw-wordmark">
              Townies Open<sup>{TOWNIES_EDITION}</sup>
            </h1>
            <div className="hero-row">
              <div className="hero-copy">
                <div className="tw-event">
                  <div className="tw-event-date">
                    <span className="tw-label">April</span>
                    <span className="tw-display">17–18</span>
                    <span className="tw-label">2027</span>
                  </div>
                  <div className="tw-event-body">
                    <p className="tw-label-lg">{TOWNIES_COURSE}</p>
                    <p className="tw-label">Nashville, Tenn</p>
                    <p className="tw-muted">
                      Two days, two rounds, one Golden Mailbox. Proceeds benefit
                      Elizabeth&apos;s Gift.
                    </p>
                  </div>
                </div>
                <div className="actions">
                  <a className="tw-btn tw-btn-primary" href="#register">Register Now</a>
                  <a className="tw-btn" href="#sponsor">Sponsor the Open</a>
                </div>
              </div>
              <div className="disc">
                <div className="disc-art">
                  <Image
                    src="/images/townies/golf-ball-mascot.png"
                    alt="The Townies mascot, a walking golf ball with a club over his shoulder"
                    width={1080}
                    height={1350}
                    sizes="(max-width: 860px) 480px, 640px"
                    priority
                  />
                </div>
                <span className="tw-stamp">Now open</span>
              </div>
            </div>
          </div>
        </section>

        <div className="strip" data-theme="bone">
          <div className="wrap">
            <p className="tw-label">Benefiting Elizabeth&apos;s Gift</p>
            <p className="tw-label tw-muted">
              Follow along{" "}
              <a href={TOWNIES_INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
                @towniesgolf
              </a>
            </p>
          </div>
        </div>

        <section className="band band-sunk" id="the-open">
          <div className="wrap">
            <div className="split">
              <div className="stack">
                <p className="tw-label tw-muted">The Open</p>
                <h2 className="tw-display tw-display-lg">Two days, two rounds, one mailbox</h2>
                <p className="lead">
                  The Townies Open is a two-day, two-person scramble, open to golfers of
                  all ages and skill levels. Whether you&apos;re a seasoned player or just
                  picking up the game, you&apos;re welcome at the tee.
                </p>
              </div>
              <dl className="facts">
                <div>
                  <dt className="tw-label">Format</dt>
                  <dd>36 Hole, 2-Person Scramble</dd>
                </div>
                <div>
                  <dt className="tw-label">Dates</dt>
                  <dd>Saturday, April 17 and Sunday, April 18, 2027</dd>
                </div>
                <div>
                  <dt className="tw-label">Course</dt>
                  <dd>
                    {TOWNIES_COURSE}
                    <small>Nashville, Tenn</small>
                  </dd>
                </div>
                <div>
                  <dt className="tw-label">Entry</dt>
                  <dd>${TEAM_ENTRY_DOLLARS} per two-person team</dd>
                </div>
                <div>
                  <dt className="tw-label">Day 1 pairings</dt>
                  <dd>
                    Request a team to play with
                    <small>Name them when you register and we&apos;ll do our best.</small>
                  </dd>
                </div>
              </dl>
            </div>
            <div className="days">
              <div className="tw-card">
                <p className="tw-label tw-muted">Day 1</p>
                <h3 className="tw-display tw-display-md">
                  Saturday, April 17<sup className="th">th</sup>
                </h3>
                <div className="soon">
                  <span className="tw-label">Coming soon</span>
                  Tee times and the day&apos;s schedule.
                </div>
              </div>
              <div className="tw-card">
                <p className="tw-label tw-muted">Day 2</p>
                <h3 className="tw-display tw-display-md">
                  Sunday, April 18<sup className="th">th</sup>
                </h3>
                <div className="soon">
                  <span className="tw-label">Coming soon</span>
                  Tee times and the day&apos;s schedule.
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="band" id="register" data-theme="bone">
          <div className="wrap">
            <div className="split">
              <div className="stack sticky-card">
                <p className="tw-label tw-muted">Register</p>
                <h2 className="tw-display tw-display-lg">Enter your team</h2>
                <div className="tw-card tw-price">
                  <p className="tw-label tw-muted">Team entry</p>
                  <p className="tw-display tw-display-lg">${TEAM_ENTRY_DOLLARS}</p>
                  <p className="tw-label-lg">36 Hole, 2-Person Scramble</p>
                  <ul>
                    <li>Two rounds of golf for two players</li>
                    <li>Official Unofficial Townies Merch, picked up at the tournament</li>
                    <li>Opportunity to hoist the coveted Golden Mailbox</li>
                    <li>Other prizes and more surprises</li>
                  </ul>
                </div>
              </div>
              <RegisterForm />
            </div>
          </div>
        </section>

        <section className="band" id="merch">
          <div className="wrap">
            <div className="section-head">
              <p className="tw-label tw-muted">Merch</p>
              <h2 className="tw-display tw-display-lg">Official Unofficial Townies Merch</h2>
            </div>
            <div className="card-grid">
              <div className="tw-card">
                <p className="tw-label tw-muted">Included with entry</p>
                <h3 className="tw-display tw-display-md">Yours at check-in</h3>
                <p>
                  Every team entry comes with merch for both players. Pick it up at the
                  tournament.
                </p>
              </div>
              <div className="tw-card">
                <p className="tw-label tw-muted">Want more</p>
                <h3 className="tw-display tw-display-md">We&apos;ll ship it</h3>
                <p>
                  Order extra for yourself or for the people who put up with your golf.
                  Extra merch can be shipped.
                </p>
              </div>
            </div>
            <div className="soon" style={{ marginTop: "var(--space-5)" }}>
              <span className="tw-label">Coming soon</span>
              The shop opens here with this year&apos;s merch.
            </div>
          </div>
        </section>

        <section className="band band-sunk" id="the-mailbox">
          <div className="wrap">
            <div className="mailbox">
              <Image
                src="/townies/golden-mailbox-reverse.svg"
                alt="The Golden Mailbox trophy"
                width={440}
                height={440}
              />
              <div className="stack">
                <p className="tw-label tw-muted">The Mailbox</p>
                <h2 className="tw-display tw-display-lg">The coveted Golden Mailbox</h2>
                <p className="lead">
                  One team hoists it on Sunday. Everyone else thinks about it until next
                  April.
                </p>
                <div className="soon">
                  <span className="tw-label">Coming soon</span>
                  Past champions.
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="band" id="the-cause" data-theme="bone">
          <div className="wrap">
            <div className="split">
              <div className="stack">
                <p className="tw-label tw-muted">The Cause</p>
                <h2 className="tw-display tw-display-lg">Where the money goes</h2>
                <p className="lead">
                  Elizabeth&apos;s Gift provides mobility and medical equipment to people
                  who need it and cannot afford it. Proceeds from the Townies Open
                  directly fund that equipment.
                </p>
                <div className="tw-partner" style={{ marginTop: "var(--space-4)" }}>
                  <span className="tw-wordmark wm">Townies Open</span>
                  <span className="tw-partner-rule" />
                  <div>
                    <p className="tw-label tw-muted eyebrow-sm">Benefiting</p>
                    <p className="tw-partner-name">Elizabeth&apos;s Gift</p>
                  </div>
                </div>
                <div className="actions" style={{ marginTop: "var(--space-4)" }}>
                  <Link className="tw-btn" href="/">Meet Elizabeth&apos;s Gift</Link>
                  <Link className="tw-btn" href="/donate">Make a Donation</Link>
                </div>
              </div>
              <SponsorForm />
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="wrap">
          <div className="stack">
            <a className="logo" href="#top" aria-label="Townies Open, back to top">
              <Image
                src="/townies/townies-open-wordmark-reverse.svg"
                alt="Townies Open"
                width={240}
                height={41}
              />
            </a>
            <p className="tw-label">The official golf tournament of unofficial golf</p>
          </div>
          <div className="meta">
            <p className="tw-label">April 17–18, 2027 · {TOWNIES_COURSE} · Nashville, Tenn</p>
            <p className="tw-label tw-muted">
              Benefiting <Link href="/">Elizabeth&apos;s Gift</Link>
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
