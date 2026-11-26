import { useState } from "react";
import { ArrowRight, ArrowUpRight, CalendarDays, Check, Clock3, Menu, ShieldCheck, Users, X } from "lucide-react";
import ThemeControl from "./ThemeControl";
import AndroidDownload from "./AndroidDownload";
import "./landing.css";

const steps = [
  { n: "01", title: "Know who's available", copy: "Your team shares the hours that work for them. Leave requests stay in the same picture." },
  { n: "02", title: "Build the week together", copy: "Create shifts, see conflicts, and make adjustments before you publish the schedule." },
  { n: "03", title: "Keep everyone in sync", copy: "Workers see their shifts, record attendance, and get notified when something changes." },
];

function Brand() {
  return <span className="site-brand"><span className="site-mark" aria-hidden="true"><span /></span><span>ShiftBalance</span></span>;
}

function ScheduleVisual() {
  return <div className="site-visual" aria-label="Illustration of a team schedule connected to a worker's upcoming shift">
    <div className="site-visual-orbit" />
    <div className="site-visual-main">
      <div className="site-preview-top"><span className="site-preview-mark"><span /></span><span>Team schedule</span><span className="site-preview-week">This week <CalendarDays size={14} /></span></div>
      <div className="site-preview-title"><div><small>OPERATIONS / WEEK VIEW</small><strong>A clear view of the week.</strong></div><span className="site-live"><i /> Ready to plan</span></div>
      <div className="site-preview-grid"><div className="site-preview-head"><span>TEAM</span><span>MON</span><span>TUE</span><span>WED</span><span>THU</span></div>
        <div className="site-preview-row"><span><b>AM</b> Alex Morgan</span><em>9–5</em><em>9–5</em><em className="site-preview-off">Off</em><em>9–5</em></div>
        <div className="site-preview-row"><span><b>JL</b> Jordan Lee</span><em className="site-preview-off">Off</em><em>10–6</em><em>10–6</em><em>10–6</em></div>
        <div className="site-preview-row"><span><b>SR</b> Sam Rivera</span><em>8–4</em><em className="site-preview-off">Off</em><em>8–4</em><em>8–4</em></div>
      </div><div className="site-preview-foot"><span><Users size={15} /> Your team, one shared plan</span><span>SHIFTBALANCE / SCHEDULE</span></div>
    </div>
    <div className="site-worker-note"><div className="site-worker-note-top"><span className="site-worker-avatar">AM</span><span><small>WORKER VIEW</small><strong>My next shift</strong></span><span className="site-note-check"><Check size={16} /></span></div><div className="site-worker-time"><Clock3 size={17} /> Monday · 9:00 AM – 5:00 PM</div><div className="site-worker-bottom">Everything I need, right here <ArrowUpRight size={15} /></div></div>
    <div className="site-connector" aria-hidden="true"><span /></div>
  </div>;
}

export default function Landing({ onLogin, onRegister, themePreference, onThemeChange, isDarkMode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  return <div className="sb-site">
    <header className="site-header"><div className="site-container site-header-inner"><a href="#top" className="site-logo" aria-label="ShiftBalance home"><Brand /></a>
      <nav className={menuOpen ? "site-nav open" : "site-nav"} aria-label="Main navigation"><a href="#how-it-works" onClick={() => setMenuOpen(false)}>How it works</a><a href="#business" onClick={() => setMenuOpen(false)}>For businesses</a><a href="#workers" onClick={() => setMenuOpen(false)}>For workers</a><a href="#android-app" onClick={() => setMenuOpen(false)}>Android app</a><button className="site-nav-mobile-login" onClick={onLogin}>Sign in</button></nav>
      <div className="site-header-actions"><ThemeControl preference={themePreference} onChange={onThemeChange} isDarkMode={isDarkMode} /><button className="site-signin" onClick={onLogin}>Sign in</button><button className="site-button site-button-small" onClick={onRegister}>Get started <ArrowUpRight size={16} /></button><button className="site-menu-toggle" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X size={22} /> : <Menu size={22} />}</button></div>
    </div></header>
    <main id="top">
      <section className="site-hero"><div className="site-container site-hero-layout"><div className="site-hero-copy"><div className="site-eyebrow"><span /> A BETTER WAY TO WORK TOGETHER</div><h1>Make room for <em>everyone</em> in the workweek.</h1><p>Plan shifts with your people in mind. Keep availability, leave, schedules, and attendance connected in one calm place.</p><div className="site-hero-actions"><button className="site-button" onClick={onRegister}>Get started <ArrowRight size={19} /></button><a className="site-text-link" href="#how-it-works">See how it works <ArrowUpRight size={17} /></a></div><div className="site-hero-caption"><span className="site-caption-line" /> Built for the people who plan the week and the people who work it.</div></div><ScheduleVisual /></div></section>
      <div className="site-ticker"><div className="site-container"><span>ONE SHARED WORKWEEK</span><span>Availability</span><span>Scheduling</span><span>Leave</span><span>Attendance</span><span>Team updates</span></div></div>
      <section id="how-it-works" className="site-section site-process"><div className="site-container"><div className="site-section-intro"><span className="site-kicker">THE WAY IT WORKS</span><h2>From scattered details to<br /><em>a week that makes sense.</em></h2><p>Less chasing. More clarity. Each part of the workweek has a place, and everyone can see what matters to them.</p></div><div className="site-steps">{steps.map((step) => <article className="site-step" key={step.n}><span className="site-step-number">{step.n}</span><div><h3>{step.title}</h3><p>{step.copy}</p></div><ArrowUpRight size={20} strokeWidth={1.5} /></article>)}</div></div></section>
      <section id="business" className="site-feature-section"><div className="site-container site-feature-grid"><div className="site-feature-copy"><span className="site-kicker">FOR BUSINESSES</span><h2>Plan with confidence.<br /><em>Lead with clarity.</em></h2><p>Give your team a dependable schedule while keeping the moving parts of a busy week under control.</p><ul><li><Check size={18} /> See availability and leave before assigning shifts</li><li><Check size={18} /> Spot schedule conflicts early</li><li><Check size={18} /> Keep attendance and reports within reach</li></ul><button className="site-inline-action" onClick={onRegister}>Set up your team <ArrowRight size={18} /></button></div><div className="site-feature-art site-business-art"><div className="site-art-label">A MORE ORGANIZED WORKWEEK</div><div className="site-art-window"><div className="site-art-window-head"><span><i /> <i /> <i /></span><strong>Schedule overview</strong><span>MON — SUN</span></div><div className="site-art-schedule"><span>MONDAY</span><div><b>AM</b><strong>Alex Morgan</strong><small>09:00 – 17:00</small></div><div><b>SR</b><strong>Sam Rivera</strong><small>08:00 – 16:00</small></div><span>TUESDAY</span><div><b>JL</b><strong>Jordan Lee</strong><small>10:00 – 18:00</small></div></div></div><div className="site-art-floating"><ShieldCheck size={19} /><span><strong>Make informed decisions</strong><small>See the details before publishing</small></span></div></div></div></section>
      <section id="workers" className="site-feature-section site-worker-section"><div className="site-container site-feature-grid"><div className="site-feature-art site-worker-art"><div className="site-phone"><div className="site-phone-top"><span>ShiftBalance</span><span>•••</span></div><small>YOUR WORKWEEK</small><h3>Good morning, Alex.</h3><div className="site-phone-shift"><span>NEXT UP</span><strong>Monday shift</strong><p>9:00 AM – 5:00 PM</p><div>Operations <ArrowUpRight size={15} /></div></div><div className="site-phone-links"><span>My availability <ArrowRight size={16} /></span><span>Leave requests <ArrowRight size={16} /></span></div></div><div className="site-worker-art-caption">The right details.<br />Right when you need them.</div></div><div className="site-feature-copy"><span className="site-kicker">FOR WORKERS</span><h2>Know your week.<br /><em>Own your time.</em></h2><p>Stay close to your schedule without searching through messages or wondering what changed.</p><ul><li><Check size={18} /> Check upcoming shifts at a glance</li><li><Check size={18} /> Share the hours you can work</li><li><Check size={18} /> Request leave and track its status</li></ul><button className="site-inline-action" onClick={onLogin}>Open your workspace <ArrowRight size={18} /></button></div></div></section>
      <section className="site-details"><div className="site-container"><div><span className="site-kicker">THE DETAILS MATTER</span><h2>One place for the whole rhythm of work.</h2></div><div className="site-detail-grid"><article><CalendarDays size={23} /><h3>Schedules that stay clear</h3><p>Build, publish, and revisit the week without losing sight of your team.</p></article><article><Clock3 size={23} /><h3>Time you can account for</h3><p>Record attendance and keep a useful view of hours worked.</p></article><article><Users size={23} /><h3>A connected team</h3><p>Availability, leave, and notifications sit alongside the schedule.</p></article></div></div></section>
      <AndroidDownload />
      <section className="site-final"><div className="site-container"><div className="site-final-inner"><span className="site-kicker">LET'S MAKE WORK WORK BETTER</span><h2>A clearer week starts here.</h2><p>Bring your team, shifts, and time together in one place.</p><div><button className="site-button site-button-light" onClick={onRegister}>Get started <ArrowRight size={19} /></button><button className="site-final-signin" onClick={onLogin}>Already have an account? Sign in <ArrowUpRight size={16} /></button></div></div></div></section>
    </main><footer className="site-footer"><div className="site-container"><Brand /><span>Make every shift count.</span><span>ShiftBalance</span></div></footer>
  </div>;
}
