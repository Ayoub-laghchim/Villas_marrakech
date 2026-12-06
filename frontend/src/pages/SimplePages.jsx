import { Link } from "react-router-dom";

const guideItems = [
  { n: "01", title: "Choose your dates", text: "Think about the pace you want: a quick city break, a longer visit, or a little of both." },
  { n: "02", title: "Pick the right space", text: "Compare bedrooms, guest capacity and amenities on each villa page to find a comfortable fit." },
  { n: "03", title: "Send a request", text: "Share your dates and details in the booking form. Your stay is confirmed after the team follows up." },
];

export function Resources() {
  return <section className="editorial-page">
    <header className="page-hero"><span className="eyebrow">A little help before you go</span><h1>Make room for<br /><em>the good bits.</em></h1><p>A few simple notes to help you choose a villa and feel ready for your Marrakech stay.</p></header>
    <div className="editorial-body">
      <div className="editorial-label"><span className="small-rule" /><span className="eyebrow">Your stay, step by step</span></div>
      <div className="guide-list">{guideItems.map((item) => <article className="guide-item" key={item.n}><span className="guide-number">{item.n}</span><div><h2>{item.title}</h2><p>{item.text}</p></div></article>)}</div>
      <div className="note-card"><span className="eyebrow">Need a hand?</span><p>Have a question about a villa or a longer stay? Send a request with your dates and we’ll be happy to help you get started.</p><Link className="underlined-link" to="/villas">Explore the villas <span aria-hidden="true">↗</span></Link></div>
    </div>
  </section>;
}

export function PublicReports() {
  return <section className="editorial-page">
    <header className="page-hero"><span className="eyebrow">A thoughtful stay begins with a plan</span><h1>Make the most<br /><em>of your time.</em></h1><p>Use this simple planning guide to bring your dates, group and villa choice together.</p></header>
    <div className="editorial-body">
      <div className="editorial-label"><span className="small-rule" /><span className="eyebrow">The planning notes</span></div>
      <div className="plan-grid">
        <article className="plan-card"><span className="plan-mark">A</span><h2>Dates &amp; duration</h2><p>Decide when you’d like to travel and how long you want to stay. Longer visits may have a monthly rate listed on the villa page.</p></article>
        <article className="plan-card"><span className="plan-mark">B</span><h2>Your group</h2><p>Check the guest capacity, bedrooms and bathrooms so everyone has the space they need.</p></article>
        <article className="plan-card"><span className="plan-mark">C</span><h2>Villa details</h2><p>Review the amenities and description, then include any questions with your reservation request.</p></article>
      </div>
      <div className="note-card"><span className="eyebrow">Ready when you are</span><p>Compare the villas and send a request when you’ve found a good fit.</p><Link className="underlined-link" to="/villas">Find your villa <span aria-hidden="true">↗</span></Link></div>
    </div>
  </section>;
}

export function About() {
  return <section className="editorial-page about-page">
    <header className="page-hero"><span className="eyebrow">Villas Marrakech</span><h1>A welcoming base<br /><em>for your time here.</em></h1><p>We bring together a small collection of private stays and make it easy to enquire directly about the details.</p></header>
    <div className="editorial-body about-body">
      <div className="editorial-label"><span className="small-rule" /><span className="eyebrow">Our approach</span></div>
      <div className="about-copy"><h2>Good hospitality<br />starts with listening.</h2><div><p>Every trip has its own rhythm. We want finding a place to stay to feel simple, clear and personal, from browsing the villa details to asking about your dates.</p><p>Explore the collection, compare what matters to you, and send a reservation request. The team will follow up with you directly about availability and next steps.</p><Link className="underlined-link" to="/villas">Discover the villas <span aria-hidden="true">↗</span></Link></div></div>
    </div>
    <div className="location-section">
      <div className="location-heading"><div><span className="eyebrow">Find us in Marrakech</span><h2>Come a little closer.</h2></div><a className="underlined-link" href="https://maps.app.goo.gl/rpmMxd7TmYwaHpoS8?g_st=ic" target="_blank" rel="noreferrer">Get directions <span aria-hidden="true">↗</span></a></div>
      <div className="location-map-wrap">
        <iframe
          title="Villa location in Marrakech"
          src="https://maps.google.com/maps?q=31.529333,-7.918722&z=15&output=embed"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
        <div className="location-map-note"><span className="location-pin" aria-hidden="true">⌖</span><span><strong>Villas Marrakech</strong><small>31°31′45.6″N 7°55′07.4″W · Marrakech, Morocco</small></span></div>
      </div>
    </div>
  </section>;
}
