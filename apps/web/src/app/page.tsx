import { APP_VERSION } from "@serrian/contracts";
import Link from "next/link";

const environments = [
  ["Player Environment", "Step into the adventure.", "Explore environments and experience campaigns through your character."],
  ["Creator Studio", "Give your world form.", "Prepare worlds, places, characters and adventures for the table."],
  ["GOD Environment", "Bring the story to life.", "Guide a shared campaign, its encounters and its unfolding possibilities."],
  ["Administration", "Care for the platform.", "Manage access, content and the health of the shared experience."],
];

export default function Home() {
  return <main>
    <header className="masthead"><Link className="wordmark" href="/">SERRIAN TIDE <span>RPG MAKER</span></Link><span className="version">Graphical preview · V{APP_VERSION}</span></header>
    <section className="hero" aria-labelledby="hero-title">
      <p className="eyebrow">A place for worlds to become adventures</p>
      <h1 id="hero-title">Your world.<br /><em>A shared adventure.</em></h1>
      <p className="intro">The freedom of tabletop roleplaying, brought into an interactive 3D world. Build the places you imagine. Experience them together.</p>
      <Link className="primary-button preview-launch-link" href="/physical">Open graphical preview</Link>
      <p className="notice">Shape a traveler&apos;s look, try separate visual layers and props, then explore physical paths, a raised terrace and an enterable workshop. Campaign play arrives in later builds.</p>
    </section>
    <section className="environments" aria-labelledby="environments-title">
      <div className="section-heading"><h2 id="environments-title">One world. Many ways to shape it.</h2><p>The environments planned for Serrian Tide RPG Maker.</p></div>
      <div className="grid">{environments.map(([name, title, description]) => <article className="environment" key={name}>
        <p className="environment-name">{name}</p><h3>{title}</h3><p>{description}</p><span className="planned">Planned</span>
      </article>)}</div>
    </section>
    <footer><span>Serrian Tide RPG Maker</span><span>Independent worlds. Shared stories.</span></footer>
  </main>;
}
