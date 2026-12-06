import { Link } from "react-router-dom";

const highlights = [
  { number: "01", title: "Find your place", text: "Explore a small collection of Marrakech villas and choose the stay that fits your plans." },
  { number: "02", title: "Make it yours", text: "Compare the details, amenities and rates before sending a reservation request." },
  { number: "03", title: "Plan with a person", text: "Your request is reviewed personally, so you can ask questions before your stay is confirmed." },
];

export default function Home() {
  return (
    <div className="home-page">
      <section className="hero">
        <div className="hero-shade" />
        <div className="hero-content">
          <span className="eyebrow hero-eyebrow">A slower kind of Marrakech</span>
          <h1>Find your own<br /><em>piece of the Red City.</em></h1>
          <p>Thoughtful stays, warm light and room to make the days your own. Discover a Marrakech villa for your next escape.</p>
          <div className="hero-actions">
            <Link to="/villas" className="btn primary">Explore the villas <span aria-hidden="true">↗</span></Link>
            <Link to="/about" className="hero-text-link">A little about us <span aria-hidden="true">→</span></Link>
          </div>
        </div>
        <div className="hero-caption"><span className="caption-line" /> Private stays in Marrakech</div>
        <div className="hero-index">01 <span>/</span> 03</div>
      </section>

      <section className="intro-section section-wrap">
        <div className="intro-kicker"><span className="eyebrow">Stay a little differently</span><span className="small-rule" /></div>
        <div className="intro-copy">
          <h2>Room to slow down.<br /><em>Space to feel at home.</em></h2>
          <p>Whether you’re here for a few days or a longer change of scene, our collection makes it easy to find a place that feels right. Browse at your own pace, then send us a request to get the conversation started.</p>
          <Link to="/villas" className="underlined-link">See the collection <span aria-hidden="true">↗</span></Link>
        </div>
      </section>

      <section className="process-section">
        <div className="section-wrap">
          <div className="section-heading">
            <div><span className="eyebrow">From first look to check-in</span><h2>A simple way to<br /><em>plan your stay.</em></h2></div>
            <p>Good trips begin with a place that feels right. We keep the first steps clear and personal.</p>
          </div>
          <div className="steps-grid">
            {highlights.map((item) => <article className="step-card" key={item.number}><span className="step-number">{item.number}</span><h3>{item.title}</h3><p>{item.text}</p></article>)}
          </div>
        </div>
      </section>

      <section className="closing-cta section-wrap">
        <div><span className="eyebrow">Your Marrakech stay starts here</span><h2>Somewhere lovely<br /><em>is waiting.</em></h2></div>
        <Link to="/villas" className="btn primary">Browse available villas <span aria-hidden="true">↗</span></Link>
      </section>
    </div>
  );
}
