import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Asterisk,
  Check,
  Code2,
  Command,
  Layers3,
  Menu,
  Moon,
  MoveUpRight,
  Palette,
  Send,
  ShieldCheck,
  Sparkles,
  Sun,
  X,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import ReviewsPage from './ReviewsPage'
import { addReview, getReviews, type Review } from './reviews'
import './App.css'

type Theme = 'light' | 'dark'

const email = 'softdevdeveloper21@gmail.com'
const siteBasePath = import.meta.env.BASE_URL
const currentYear = new Date().getFullYear()
const maxProjectPdfSize = 5 * 1024 * 1024
const navItems = ['About', 'Services', 'Projects', 'Skills', 'Process', 'Contact']

const services: { icon: LucideIcon; number: string; title: string; text: string }[] = [
  { icon: Code2, number: '01', title: 'Web development', text: 'Fast, accessible websites and web apps that feel effortless to use.' },
  { icon: Command, number: '02', title: 'Custom software', text: 'Purpose-built tools that make the way your team works a little simpler.' },
  { icon: Palette, number: '03', title: 'UI / UX design', text: 'Clear, considered interfaces shaped around real people and real needs.' },
  { icon: Layers3, number: '04', title: 'Full-stack solutions', text: 'Thoughtful front ends, dependable back ends, and everything between.' },
  { icon: ShieldCheck, number: '05', title: 'API & backend', text: 'Secure integrations and well-structured services, made to grow with you.' },
  { icon: Zap, number: '06', title: 'Care & optimization', text: 'Ongoing improvements to keep your product quick, healthy, and reliable.' },
]

const stack = [
  ['React', 'Core'],
  ['TypeScript', 'Core'],
  ['Node.js', 'Core'],
  ['Python', 'Core'],
  ['FastAPI', 'Building'],
  ['Docker', 'Building'],
  ['Solidity', 'Exploring'],
  ['Ethereum', 'Exploring'],
  ['MongoDB', 'Core'],
  ['MySQL', 'Core'],
  ['Git', 'Core'],
]

const templates = [
  { name: 'Atlas', category: 'Business', pages: 7, description: 'A confident home for ambitious teams.', colors: 'template-atlas', stack: 'React · TypeScript' },
  { name: 'Verdant', category: 'E-commerce', pages: 9, description: 'A calmer way to shop thoughtfully.', colors: 'template-verdant', stack: 'React · Stripe' },
  { name: 'Canvas', category: 'Portfolio', pages: 5, description: 'A portfolio that lets the work speak.', colors: 'template-canvas', stack: 'React · Motion' },
  { name: 'Orbit', category: 'SaaS', pages: 8, description: 'A clear launchpad for your next product.', colors: 'template-orbit', stack: 'React · Node.js' },
  { name: 'Ember', category: 'Landing', pages: 1, description: 'One focused page. One clear next step.', colors: 'template-ember', stack: 'React · TypeScript' },
  { name: 'Clinic', category: 'Healthcare', pages: 6, description: 'A welcoming first visit for every patient.', colors: 'template-clinic', stack: 'React · FastAPI' },
  { name: 'Bistro', category: 'Hospitality', pages: 4, description: 'A little taste of what is on the menu.', colors: 'template-bistro', stack: 'React · CMS' },
  { name: 'Scholar', category: 'Education', pages: 8, description: 'Make learning easier to find and follow.', colors: 'template-scholar', stack: 'React · Node.js' },
  { name: 'Studio', category: 'Agency', pages: 6, description: 'A distinctive home for creative thinkers.', colors: 'template-studio', stack: 'React · Motion' },
]

const templateFilters = ['All', 'Business', 'E-commerce', 'Portfolio', 'SaaS', 'Landing']

function Logo() {
  return (
    <a className="brand" href={siteBasePath} aria-label="SOFTdev home">
      <span className="brand-mark" aria-hidden="true"><img src={`${siteBasePath}softdev-logo.png`} alt="" /></span>
      <span>SOFT<span className="brand-light">dev</span></span>
    </a>
  )
}

function Header({ theme, onThemeToggle }: { theme: Theme; onThemeToggle: () => void }) {
  const [menuOpen, setMenuOpen] = useState(false)
  return (
    <header className="site-header">
      <div className="header-inner">
        <Logo />
        <nav className={`main-nav${menuOpen ? ' is-open' : ''}`} aria-label="Main navigation">
          {navItems.map((item) => (
            <a key={item} href={`${siteBasePath}#${item.toLowerCase()}`} onClick={() => setMenuOpen(false)}>{item}</a>
          ))}
          <a className="mobile-project-link" href={`${siteBasePath}#contact`} onClick={() => setMenuOpen(false)}>Start a project <ArrowUpRight size={15} /></a>
        </nav>
        <div className="header-actions">
          <button className="theme-toggle" type="button" onClick={onThemeToggle} aria-label={`Switch to ${theme === 'light' ? 'night' : 'day'} mode`}>
            {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
          </button>
          <a className="button button-small button-dark header-cta" href={`${siteBasePath}#contact`}>Start a project <ArrowUpRight size={15} /></a>
          <button className="menu-toggle" type="button" onClick={() => setMenuOpen((open) => !open)} aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen}>
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
    </header>
  )
}

function WorkspaceArt() {
  return (
    <div className="workspace-art" aria-hidden="true">
      <div className="art-glow" />
      <div className="art-sun"><span /></div>
      <div className="art-window"><i /><i /><i /><i /><div className="window-plant"><b /><b /><b /><b /><em /></div></div>
      <div className="art-wall-note note-one">ship small<br />ship often<span>✳</span></div>
      <div className="art-wall-note note-two"><span>IDEAS →</span><b>REALITY</b><i /></div>
      <div className="art-shelf"><i /><i /><i /><span /><span /></div>
      <div className="art-monitor">
        <div className="monitor-top"><span /><span /><span /><b>softdev / workspace</b></div>
        <div className="monitor-content">
          <div className="code-lines"><i /><i /><i /><i /><i /><i /><i /><i /></div>
          <div className="monitor-copy"><small>GOOD IDEAS<br />DESERVE</small><strong>GOOD<br />SOFTWARE.</strong><span>MAKE SOMETHING MATTER ↗</span></div>
          <div className="monitor-sun" />
        </div>
        <div className="monitor-neck" />
      </div>
      <div className="art-desk">
        <div className="desk-top"><span className="desk-mug"><i /></span><span className="desk-book"><i /><i /><i /></span><span className="desk-laptop"><i /><b /></span><span className="desk-pencil" /></div>
        <div className="desk-leg left-leg" /><div className="desk-leg right-leg" />
      </div>
      <div className="art-chair"><i /><span /><b /></div>
      <div className="floating-label label-code"><Code2 size={13} /> built with care</div>
      <div className="floating-label label-spark"><Sparkles size={14} /> little details, big difference</div>
      <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
    </div>
  )
}

function Hero() {
  return (
    <section className="hero section-shell" id="home">
      <div className="hero-copy">
        <div className="eyebrow"><span className="status-dot" /> INDEPENDENT DIGITAL STUDIO <span className="eyebrow-line" /></div>
        <h1>Turning ideas into <span>digital reality.</span></h1>
        <p className="hero-intro">We build thoughtful software and digital experiences for people with something good to put into the world.</p>
        <div className="hero-actions">
          <a className="button button-dark" href="#projects">Explore our work <ArrowUpRight size={16} /></a>
          <a className="text-link" href="#contact">Let’s build something <ArrowRight size={16} /></a>
        </div>
        <div className="hero-footnote"><span>SMALL STUDIO. BIG-PICTURE THINKING.</span><span className="hero-footnote-mark"><Asterisk size={18} /> EST. WITH INTENTION</span></div>
      </div>
      <WorkspaceArt />
      <a className="scroll-cue" href="#about"><span>SCROLL TO EXPLORE</span><ArrowDown size={14} /></a>
      <div className="hero-index">01 <span>/</span> 06</div>
    </section>
  )
}

function SectionHeading({ index, label, title, emphasis }: { index: string; label: string; title: string; emphasis?: string }) {
  return (
    <div className="section-heading">
      <span className="section-index">{index} <i /></span>
      <div>
        <p className="eyebrow section-eyebrow">{label}</p>
        <h2>{title}{emphasis && <> <span>{emphasis}</span></>}</h2>
      </div>
    </div>
  )
}

function About() {
  return (
    <section className="about-section section-shell section-pad" id="about">
      <SectionHeading index="01" label="A LITTLE ABOUT US" title="Good work starts with" emphasis="good questions." />
      <div className="about-content">
        <p className="about-lead">We’re SOFTdev, a small independent software studio bringing a thoughtful, hands-on approach to every build.</p>
        <div className="about-aside">
          <p>We pair modern engineering with intuitive design to make digital products feel clear, dependable, and genuinely useful. No unnecessary complexity. No one-size-fits-all answers. Just careful work, built around what you actually need.</p>
          <a className="text-link" href="#process">How we work <ArrowRight size={15} /></a>
        </div>
      </div>
      <div className="promise-row">
        <div><span className="promise-icon"><Check size={17} /></span><span>Modern code, built to last</span></div>
        <div><span className="promise-icon"><Check size={17} /></span><span>People-first experience</span></div>
        <div><span className="promise-icon"><Check size={17} /></span><span>Mobile-first by default</span></div>
        <div><span className="promise-icon"><Check size={17} /></span><span>Honest, close collaboration</span></div>
      </div>
    </section>
  )
}

function Services() {
  return (
    <section className="services-section section-pad" id="services">
      <div className="section-shell">
        <SectionHeading index="02" label="WHAT WE CAN DO" title="From first sketch to" emphasis="final release." />
        <p className="section-description">A thoughtful partner for the full journey—or the one piece you need right now.</p>
        <div className="service-grid">
          {services.map(({ icon: Icon, number, title, text }) => (
            <article className="service-card" key={number}>
              <div className="service-card-top"><span className="service-icon"><Icon size={20} strokeWidth={1.7} /></span><span className="mono-number">{number}</span></div>
              <h3>{title}</h3><p>{text}</p>
              <span className="card-arrow"><ArrowUpRight size={16} /></span>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function Projects({ onRequestTemplate }: { onRequestTemplate: (name: string) => void }) {
  const [dialogOpen, setDialogOpen] = useState(false)
  const [filter, setFilter] = useState('All')
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (dialogOpen && !dialog.open) dialog.showModal()
    if (!dialogOpen && dialog.open) dialog.close()
  }, [dialogOpen])

  const visibleTemplates = filter === 'All' ? templates : templates.filter((item) => item.category === filter)

  return (
    <section className="projects-section section-shell section-pad" id="projects">
      <SectionHeading index="03" label="SELECTED WORK" title="A few ideas, brought" emphasis="to life." />
      <div className="projects-grid">
        <article className="project-card project-ayuchain">
          <div className="project-visual ayu-visual"><div className="ayu-orbit"><span /><span /><span /><i /></div><div className="ayu-card"><small>AYUCHAIN / VERIFIED</small><strong>Care, with<br />confidence.</strong><span><ShieldCheck size={15} /> Practitioner verified</span></div><div className="project-visual-caption">TRUST, MADE VISIBLE</div></div>
          <div className="project-info"><div><span className="project-number">PROJECT 01</span><h3>AyuChain</h3></div><span className="project-open" aria-label="AyuChain project"><ArrowUpRight size={18} /></span><p>A considered healthcare platform connecting verified practitioners and tamper-proof prescriptions.</p><div className="tag-row"><span>HEALTHCARE</span><span>BLOCKCHAIN</span><span>PRODUCT DESIGN</span></div></div>
        </article>
        <article className="project-card project-soar">
          <div className="project-visual soar-visual"><div className="soar-grid" /><div className="soar-window"><div className="soar-head"><span>INCIDENT OVERVIEW</span><i>● LIVE</i></div><div className="soar-chart"><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /></div><div className="soar-stats"><span>THREATS<br /><b>08</b></span><span>RESOLVED<br /><b>24</b></span><span>RESPONSE<br /><b>1.2m</b></span></div></div><div className="project-visual-caption">CLARITY IN THE CHAOS</div></div>
          <div className="project-info"><div><span className="project-number">PROJECT 02</span><h3>SOAR</h3></div><span className="project-open" aria-label="SOAR project"><ArrowUpRight size={18} /></span><p>An incident-triage experience that helps security teams spot signals and act with confidence.</p><div className="tag-row"><span>CYBERSECURITY</span><span>SAAS</span><span>DATA VISUALIZATION</span></div></div>
        </article>
        <article className="project-card project-next">
          <div className="project-visual next-visual"><div className="next-star"><Asterisk size={76} strokeWidth={0.8} /></div><span className="next-word">GOOD THINGS<br />ARE IN MOTION.</span><span className="project-visual-caption">YOUR IDEA, NEXT</span></div>
          <div className="project-info"><div><span className="project-number">PROJECT 03</span><h3>Your idea, next</h3></div><span className="project-open" aria-label="Coming soon"><ArrowUpRight size={18} /></span><p>We’re making room for the next interesting challenge. It might be yours.</p><div className="tag-row"><span>COMING SOON</span><span>OPEN BRIEF</span></div></div>
        </article>
        <article className="template-feature">
          <div className="template-feature-art"><div className="template-mini mini-one"><i /><b /><span /></div><div className="template-mini mini-two"><i /><b /><span /></div><div className="template-mini mini-three"><i /><b /><span /></div><div className="template-spark"><Sparkles size={22} /></div><span className="template-count">09 STARTING POINTS</span></div>
          <div className="template-feature-copy"><span className="project-number">A QUICKER WAY TO GET STARTED</span><h3>Good bones.<br /><span>Your own thing.</span></h3><p>Explore a small collection of flexible starting points, ready to make your own.</p><button className="button button-light" type="button" onClick={() => setDialogOpen(true)}>Browse 9 templates <ArrowUpRight size={15} /></button></div>
        </article>
      </div>

      <dialog className="template-dialog" ref={dialogRef} onCancel={() => setDialogOpen(false)} onClick={(event) => { if (event.target === dialogRef.current) setDialogOpen(false) }}>
        <div className="dialog-heading"><div><p className="eyebrow">THE TEMPLATE LIBRARY</p><h2>A good place to <span>begin.</span></h2></div><button className="dialog-close" type="button" onClick={() => setDialogOpen(false)} aria-label="Close template library"><X size={20} /></button></div>
        <p className="dialog-intro">These are starting points, not straightjackets. We’ll shape the right one around your idea.</p>
        <div className="template-filters" aria-label="Filter templates">
          {templateFilters.map((item) => <button key={item} type="button" className={filter === item ? 'is-selected' : ''} onClick={() => setFilter(item)}>{item}</button>)}
        </div>
        <div className="template-grid">
          {visibleTemplates.map((item) => <article className="template-card" key={item.name}>
            <div className={`template-preview ${item.colors}`}><span className="preview-brand">{item.name.toUpperCase()}</span><div className="preview-layout"><i /><i /><i /><i /></div><b>{item.name}</b></div>
            <div className="template-card-details"><div className="template-title"><h3>{item.name}</h3><span>{item.pages} pages</span></div><p>{item.description}</p><div className="template-meta"><span>{item.category}</span><span>{item.stack}</span></div><button type="button" className="template-request" onClick={() => { setDialogOpen(false); onRequestTemplate(item.name) }}>Request this <ArrowRight size={14} /></button></div>
          </article>)}
        </div>
      </dialog>
    </section>
  )
}

function Skills() {
  return (
    <section className="skills-section section-pad" id="skills">
      <div className="section-shell">
        <SectionHeading index="04" label="TOOLS WITH PURPOSE" title="The right tool for" emphasis="the right reason." />
        <div className="skills-layout">
          <div className="skills-copy"><p>We care more about solving the problem than collecting logos. Here’s where we’re strongest today—and where we’re continuing to learn.</p><div className="skill-legend"><span><i className="legend-core" /> CORE PRACTICE</span><span><i className="legend-building" /> BUILDING</span><span><i className="legend-exploring" /> EXPLORING</span></div></div>
          <div className="stack-cloud">{stack.map(([name, level]) => <span className={`stack-chip chip-${level.toLowerCase()}`} key={name}>{name}<i /></span>)}</div>
        </div>
      </div>
    </section>
  )
}

function Quote() {
  return (
    <section className="quote-section section-shell">
      <span className="quote-mark">“</span>
      <blockquote>Good technology should feel <span>less like technology</span>—and more like things finally working the way they should.</blockquote>
      <div className="quote-credit"><span /> THE SOFTdev WAY</div>
      <div className="quote-decoration">S<span>/</span>D</div>
    </section>
  )
}

function Process() {
  const steps = [
    ['01', 'Discover', 'Get to the heart of the problem, your people, and what success looks like.'],
    ['02', 'Design', 'Map the experience and make sure we’re solving the right thing.'],
    ['03', 'Develop', 'Build in thoughtful increments, with you in the loop throughout.'],
    ['04', 'Test', 'Check the details, edge cases, and real-world experience.'],
    ['05', 'Launch', 'Get it out into the world with a clear, confident handover.'],
    ['06', 'Grow', 'Learn from what happens next and keep making it better.'],
  ]
  return (
    <section className="process-section section-shell section-pad" id="process">
      <SectionHeading index="05" label="HOW WE MAKE IT HAPPEN" title="Small steps. Thoughtful" emphasis="progress." />
      <p className="section-description">No mystery, no disappearing acts. Just a clear path and good communication.</p>
      <div className="process-grid">{steps.map(([number, title, text]) => <article className="process-step" key={number}><span className="process-number">{number}</span><div className="process-node" /><h3>{title}</h3><p>{text}</p></article>)}</div>
    </section>
  )
}

function RatingFaces({ value, onChange }: { value: number; onChange: (value: number) => void }) {
  const labels = ['Not great', 'Okay', 'Good', 'Great', 'Loved it']
  const mouths = ['M27 39 Q36 30 45 39', 'M27 37 H45', 'M27 35 Q36 44 45 35', 'M26 33 Q36 47 46 33', 'M25 31 Q36 49 47 31']
  return (
    <div className="rating-faces" role="radiogroup" aria-label="How was your experience?">
      {labels.map((label, index) => {
        const score = index + 1
        return <button className={`rating-face${value === score ? ' is-active' : ''}`} type="button" role="radio" aria-checked={value === score} aria-label={`${score}: ${label}`} key={label} onClick={() => onChange(score)}>
          <svg viewBox="0 0 72 72" aria-hidden="true"><circle className="face-circle" cx="36" cy="36" r="29" /><circle className="face-eye" cx="27" cy="29" r="2.1" /><circle className="face-eye" cx="45" cy="29" r="2.1" /><path className="face-mouth" d={mouths[index]} />{score === 5 && <path className="face-spark" d="M56 12v8m-4-4h8M13 21v6m-3-3h6" />}</svg>
          <span>{label}</span>
        </button>
      })}
    </div>
  )
}

function Contact({ initialMessage }: { initialMessage: string }) {
  const [rating, setRating] = useState(0)
  const [message, setMessage] = useState(initialMessage)
  const [projectNotice, setProjectNotice] = useState('')
  const [ratingNotice, setRatingNotice] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [reviewSummary, setReviewSummary] = useState(() => summarize(getReviews()))

  async function handleProjectSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    if (!form.reportValidity()) return

    const data = new FormData(form)
    const name = String(data.get('name') ?? '').trim()
    const senderEmail = String(data.get('email') ?? '').trim()
    const company = String(data.get('company') ?? '').trim()
    const projectType = String(data.get('type') ?? '') || 'Not sure yet'
    const projectMessage = String(data.get('message') ?? '').trim()
    const projectPdf = data.get('projectPdf')
    if (projectPdf instanceof File && projectPdf.name) {
      if (projectPdf.size > maxProjectPdfSize) {
        setProjectNotice('The PDF must be 5 MB or smaller.')
        return
      }
      if (!projectPdf.name.toLowerCase().endsWith('.pdf')) {
        setProjectNotice('Please attach a PDF file.')
        return
      }
    }

    data.set('name', name)
    data.set('email', senderEmail)
    data.set('company', company)
    data.set('type', projectType)
    data.set('message', projectMessage)

    setIsSending(true)
    setProjectNotice('')
    try {
      const endpoint = window.location.hostname === 'dineshkumarjangir.github.io'
        ? 'https://softdev.softdevdeveloper21.workers.dev/api/project'
        : '/api/project'
      const response = await fetch(endpoint, {
        method: 'POST',
        body: data,
      })

      if (!response.headers.get('Content-Type')?.toLowerCase().includes('application/json')) {
        throw new Error('Project API returned an unexpected response.')
      }

      if (!response.ok) {
        let notice = `We couldn’t send your details. Please try again or email us at ${email}.`
        if (response.status === 400) notice = 'Please check your project details and try again.'
        if (response.status === 413) notice = 'The PDF must be 5 MB or smaller.'
        if (response.status === 415) notice = 'Please attach a valid PDF file.'
        if (response.status === 429) notice = 'Too many requests. Please wait a minute and try again.'
        setProjectNotice(notice)
        return
      }

      form.reset()
      setMessage('')
      setProjectNotice('Your project details have been sent. We’ll be in touch soon.')
    } catch (error) {
      console.error('Could not send the project enquiry.', error)
      setProjectNotice(`We couldn’t send your details. Please try again or email us at ${email}.`)
    } finally {
      setIsSending(false)
    }
  }

  function handleRatingSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    if (!rating) {
      setRatingNotice('Choose a rating before submitting your feedback.')
      return
    }

    const data = new FormData(form)
    const review: Review = {
      name: String(data.get('reviewer') ?? '').trim() || 'Anonymous',
      company: '',
      message: String(data.get('feedback') ?? '').trim(),
      rating,
      createdAt: new Date().toISOString(),
    }
    try {
      addReview(review)
    } catch (error) {
      setRatingNotice(error instanceof Error ? error.message : 'Your feedback could not be saved in this browser.')
      return
    }
    setReviewSummary(summarize(getReviews()))
    form.reset()
    setRating(0)
    setRatingNotice('Thanks for sharing your feedback!')
  }

  return (
    <section className="contact-section section-pad" id="contact">
      <div className="section-shell">
        <SectionHeading index="06" label="YOUR TURN" title="Have a good one?" emphasis="Let’s talk." />
        <div className="contact-layout">
          <div className="contact-copy"><p className="contact-lead">A half-formed idea is a perfectly good place to start.</p><p>Tell us what you’re thinking. We’ll take it from there—no pressure, just a real conversation.</p><div className="contact-email-label">OR DROP US A LINE</div><a className="contact-email" href={`mailto:${email}`}>{email}<ArrowUpRight size={17} /></a><div className="email-note"><span className="note-dot" />Prefer email? You can reach us directly at the address above.</div></div>
          <form className="contact-form" onSubmit={handleProjectSubmit}>
            <div className="form-section-heading"><h3>Start a project</h3><p>Share a few details and we’ll get back to you by email.</p></div>
            <div className="form-grid">
              <label>YOUR NAME <input type="text" name="name" autoComplete="name" placeholder="How should we call you?" required /></label>
              <label>EMAIL ADDRESS <input type="email" name="email" autoComplete="email" placeholder="you@example.com" required /></label>
              <label>COMPANY <span className="optional">(OPTIONAL)</span><input type="text" name="company" autoComplete="organization" placeholder="Where you do your thing" /></label>
              <label>PROJECT TYPE<select name="type" defaultValue=""><option value="">Not sure yet</option><option>Website</option><option>Custom software</option><option>UI / UX design</option><option>Full-stack product</option><option>Something else</option></select></label>
              <label className="form-message">A LITTLE ABOUT YOUR IDEA<textarea name="message" rows={3} placeholder="What are you hoping to make?" value={message} onChange={(event) => setMessage(event.target.value)} required /></label>
              <label className="form-message form-upload">PROJECT DOCUMENT <span className="optional">(OPTIONAL · PDF UP TO 5 MB)</span><input type="file" name="projectPdf" accept=".pdf,application/pdf" /><small>Attach one PDF to include it with your enquiry.</small></label>
            </div>
            <p className="form-privacy">Your project details and any attached PDF are sent to SOFTdev so we can reply to your enquiry.</p>
            {projectNotice && <p className="form-notice" role="status">{projectNotice}</p>}
            <div className="form-bottom"><span>We’ll only use these details to respond to your enquiry.</span><button className="button button-dark" type="submit" disabled={isSending}>{isSending ? 'Sending details…' : 'Send project details'} <Send size={15} /></button></div>
          </form>
        </div>
        <form className="rating-form" onSubmit={handleRatingSubmit}>
          <div className="rating-intro"><div><p className="eyebrow">A SEPARATE LITTLE ASK</p><h3>How was your experience?</h3><p>Your rating is optional and isn’t part of the project enquiry.</p></div></div>
          <div className="rating-form-content">
            <RatingFaces value={rating} onChange={(value) => { setRating(value); setRatingNotice('') }} />
            <div className="rating-inputs">
              <label>NAME <span className="optional">(OPTIONAL)</span><input type="text" name="reviewer" autoComplete="name" placeholder="Anonymous is fine too" /></label>
              <label>ANYTHING ELSE? <span className="optional">(OPTIONAL)</span><textarea name="feedback" rows={2} placeholder="A short note, if you’d like" /></label>
            </div>
          </div>
          {ratingNotice && <p className="form-notice" role="status">{ratingNotice}</p>}
          <div className="form-bottom rating-submit"><span>Feedback is saved in this browser only.</span><button className="button button-dark" type="submit">Submit feedback <ArrowRight size={15} /></button></div>
        </form>
        <a className="review-summary" href={`${siteBasePath}reviews`}><span className="review-summary-star">★</span><span><strong>{reviewSummary.average}</strong> out of 5 <i>·</i> {reviewSummary.count} {reviewSummary.count === 1 ? 'review' : 'reviews'} on this device</span><span className="review-summary-link">See feedback <ArrowUpRight size={14} /></span></a>
      </div>
    </section>
  )
}

function Footer({ isReviewsPage }: { isReviewsPage: boolean }) {
  return (
    <footer className="site-footer">
      <div className="section-shell footer-top"><div className="footer-brand"><Logo /><p>Turning ideas into digital reality.</p></div><div className="footer-links"><div><span>FIND YOUR WAY</span><a href={`${siteBasePath}#about`}>About</a><a href={`${siteBasePath}#services`}>Services</a><a href={`${siteBasePath}#projects`}>Projects</a><a href={`${siteBasePath}#process`}>Our process</a></div><div><span>SAY HELLO</span><a href={`mailto:${email}`}>{email}</a><a href={`${siteBasePath}reviews`}>Reviews & feedback</a></div></div><a className="footer-back-top" href={isReviewsPage ? siteBasePath : '#home'} aria-label={isReviewsPage ? 'Back to SOFTdev' : 'Back to top'}><MoveUpRight size={17} /></a></div>
      <div className="section-shell footer-bottom"><span>© {currentYear} SOFTdev. Made with intention.</span><span>INDEPENDENT BY NATURE <i>✳</i></span><a href={`mailto:${email}`}>LET’S MAKE SOMETHING GOOD <ArrowUpRight size={13} /></a></div>
    </footer>
  )
}

function summarize(reviews: Review[]) {
  if (!reviews.length) return { average: '—', count: 0 }
  const average = reviews.reduce((total, review) => total + review.rating, 0) / reviews.length
  return { average: average.toFixed(1), count: reviews.length }
}

function App() {
  const [theme, setTheme] = useState<Theme>(() => localStorage.getItem('softdev-theme') === 'dark' ? 'dark' : 'light')
  const [templateRequest, setTemplateRequest] = useState('')
  const reviewsPath = `${siteBasePath}reviews`.replace(/\/+$/, '')
  const isReviewsPage = window.location.pathname.replace(/\/+$/, '') === reviewsPath

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('softdev-theme', theme)
  }, [theme])

  const toggleTheme = () => setTheme((current) => current === 'light' ? 'dark' : 'light')

  return (
    <div className="app-shell">
      <Header theme={theme} onThemeToggle={toggleTheme} />
      {isReviewsPage
        ? <ReviewsPage />
        : <main>
          <Hero />
          <About />
          <Services />
          <Projects onRequestTemplate={(name) => {
            setTemplateRequest(name)
            window.setTimeout(() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' }), 50)
          }} />
          <Skills />
          <Quote />
          <Process />
          <Contact key={templateRequest} initialMessage={templateRequest ? `I’m interested in making something with the ${templateRequest} starting point.` : ''} />
        </main>}
      <Footer isReviewsPage={isReviewsPage} />
    </div>
  )
}

export default App
