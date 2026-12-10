import { useEffect, useRef, useState } from 'react'
import Smoke from './Smoke.jsx'
import { D } from './data.js'

const NAV = ['Home', 'About', 'Education', 'Skills', 'Projects', 'Certifications', 'Contact']
const id = n => n.toLowerCase()

function Section({ name, title, children }) {
  return (
    <section id={id(name)} className="sec">
      <h2 className="rv l">{title}</h2>
      {children}
    </section>
  )
}

function Chip({ children, onOpen }) {
  const [k, setK] = useState(0)
  const go = () => { setK(k + 1); if (onOpen) setTimeout(onOpen, 220) }
  return (
    <div className="rv glass chip" role="button" tabIndex={0} onClick={go} onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && go()}>
      <span key={k} className={k ? 'pulse' : ''}>{children}</span>
      {k > 0 && <span key={'b' + k} className="burst" aria-hidden="true">{Array.from({ length: 10 }, (_, i) => <i key={i} style={{ '--a': `${i * 36}deg` }} />)}</span>}
    </div>
  )
}

function Link({ href, children, ...r }) {
  return href
    ? <a className="btn" href={href} target="_blank" rel="noreferrer" {...r}>{children}</a>
    : null
}

export default function App() {
  const [open, setOpen] = useState(false)
  const bar = useRef(null)
  const [modal, setModal] = useState(null)
  useEffect(() => {
    if (!modal) return
    const k = e => e.key === 'Escape' && setModal(null)
    addEventListener('keydown', k); document.body.style.overflow = 'hidden'
    return () => { removeEventListener('keydown', k); document.body.style.overflow = '' }
  }, [modal])
  const btn = m => ({ role: 'button', tabIndex: 0, onClick: () => setModal(m), onKeyDown: e => e.key === 'Enter' && setModal(m) })
  const skillInfo = s => {
    const base = s.replace(/\s*\(.*\)/, '')
    const used = D.projects.filter(p => p.tech.includes(base)).map(p => p.short)
    return { label: 'Skill', title: s, text: used.length ? 'Used in these projects:' : 'Part of my technical skillset.', tags: used }
  }
  const certInfo = c => ({ label: 'Certification', title: c, text: 'One of the certifications on my resume.' })
  const eduNames = { BCA: 'Bachelor of Computer Applications', PUC: 'Pre-University Course', SSLC: 'Secondary School Leaving Certificate' }
  const eduInfo = ([deg, school, when, score]) => ({ label: 'Education', title: `${deg} – ${school}`, sub: eduNames[deg], text: [when, score].filter(Boolean).join('  •  ') })
  const projInfo = p => ({ label: 'Project', title: p.title, list: p.points, tags: p.tech })
  const leadInfo = { label: 'Leadership', title: D.leadership[0], text: D.leadership[1] }
  useEffect(() => {
    const f = () => {
      const h = document.documentElement
      bar.current.style.transform = `scaleX(${h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)})`
    }
    f(); addEventListener('scroll', f, { passive: true })
    return () => removeEventListener('scroll', f)
  }, [])
  let n = 0
  const nameEl = D.name.toUpperCase().split(' ').map(w => (
    <span className="word" key={w}>{w.split('').map(ch => { const i = n++; return <span key={i} className="ch" style={{ animationDelay: `${0.3 + i * 0.06}s` }}>{ch}</span> })}{' '}</span>
  ))

  useEffect(() => {
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('in')), { threshold: .15 })
    document.querySelectorAll('.rv').forEach(el => io.observe(el))
    return () => io.disconnect()
  }, [])

  return (
    <>
      <div className="progress" aria-hidden="true"><b ref={bar} /></div>
      <div className="fog"><i /><i /><i /><i /></div>
      <Smoke />

      <nav className="nav">
        <a href="#home" className="logo">Nithya Shree</a>
        <button className="burger" aria-label="Menu" onClick={() => setOpen(!open)}>{open ? '✕' : '☰'}</button>
        <ul className={open ? 'open' : ''}>
          {NAV.map(n => <li key={n}><a href={'#' + id(n)} onClick={() => setOpen(false)}>{n}</a></li>)}
        </ul>
      </nav>

      <main>
        <section id="home" className="hero">
          <div className="hero-in">
            <div className="hero-text">
              <p className="rv l eyebrow">HELLO, I'M</p>
              <h1 aria-label={D.name.toUpperCase()}>{nameEl}</h1>
              <p className="role rv l">FRONTEND DEVELOPER</p>
              <p className="quote rv l">"Turning creative ideas into beautiful digital experiences."</p>
              <p className="sub rv l">I'm a BCA student passionate about frontend development and building responsive, user-friendly web experiences.</p>
              <div className="row rv l">
                <a className="btn solid" href="#projects">Explore My Work</a>
                <a className="btn" href="/resume.pdf" download="Nithya_Shree_M_Resume.pdf">Download Resume</a>
              </div>
            </div>
            <div className="photo rv r"><div className="frame"><img src="/photo.jpg" alt="Portrait of Nithya Shree M" /></div></div>
          </div>
        </section>

        <Section name="About" title="ABOUT ME">
          <div className="split">
            <p className="rv l big">Frontend developer in the making.</p>
            <p className="rv r">{D.about}</p>
          </div>
          <div className="stats">
            <div className="rv"><b>7.5</b><span>BCA CGPA</span></div>
            <div className="rv"><b>{D.projects.length}</b><span>Projects</span></div>
            <div className="rv"><b>{D.certs.length}</b><span>Certifications</span></div>
            <div className="rv"><b>2027</b><span>Expected graduation</span></div>
          </div>
        </Section>

        <Section name="Education" title="EDUCATION">
          <ol className="timeline">
            {D.education.map(e => { const [deg, school, when, score] = e; return (
              <li key={deg} className="rv l glass click" {...btn(eduInfo(e))}>
                <h3>{deg} – {school}</h3>
                {(when || score) && <p>{[when, score].filter(Boolean).join('  •  ')}</p>}
              </li>
            )})}
          </ol>
        </Section>

        <Section name="Skills" title="TECHNICAL SKILLS">
          <div className="grid">
            {D.skills.map(s => <Chip key={s} onOpen={() => setModal(skillInfo(s))}>{s}</Chip>)}
            {D.learning.map(s => <Chip key={s} onOpen={() => setModal(skillInfo(s))}>{s}</Chip>)}
          </div>
        </Section>

        <Section name="Projects" title="PROJECTS">
          <div className="projs">
            {D.projects.map((p, i) => (
              <div key={p.title} className={`rv glass proj click ${i % 2 ? "l" : "r"}`} {...btn(projInfo(p))}>
                <div>
                  <div className="meta"><span className="pidx">{String(i + 1).padStart(2, '0')}</span>{i === 0 && <span className="badge">Featured</span>}<span className="ptype">{p.type}</span></div>
                  <h3>{p.title}</h3>
                  <ul>{p.points.map(t => <li key={t}>{t}</li>)}</ul>
                  {p.tech.length > 0 && <div className="tags">{p.tech.map(t => <span key={t}>{t}</span>)}</div>}
                  <span className="more">View details →</span>
                  {(p.github || p.demo) && (
                    <div className="row">
                      <Link href={p.github}>GitHub</Link>
                      <Link href={p.demo}>Live Demo</Link>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section name="Certifications" title="CERTIFICATIONS">
          <div className="grid">{D.certs.map(c => <Chip key={c} onOpen={() => setModal(certInfo(c))}>✦ {c}</Chip>)}</div>
        </Section>

        <Section name="Leadership" title="LEADERSHIP">
          <div className="rv glass click" {...btn(leadInfo)}><h3>{D.leadership[0]}</h3><p>{D.leadership[1]}</p></div>
        </Section>

        <Section name="Strengths" title="CORE STRENGTHS">
          <div className="pills">{D.strengths.map(s => <span key={s} className="rv">{s}</span>)}</div>
        </Section>

        <div className="two">
          <Section name="Languages" title="LANGUAGES"><div className="pills">{D.languages.map(s => <span key={s} className="rv">{s}</span>)}</div></Section>
          <Section name="Hobbies" title="HOBBIES"><div className="pills">{D.hobbies.map(s => <span key={s} className="rv">{s}</span>)}</div></Section>
        </div>

        <Section name="Contact" title="LET'S WORK TOGETHER.">
          <div className="contact-wrap">
            <div className="rv l">
              <p>{D.location}</p>
              <p><a href={`mailto:${D.email}`}>{D.email}</a></p>
              <div className="row">
                <Link href={D.links.github}>GitHub</Link>
                <Link href={D.links.linkedin}>LinkedIn</Link>
              </div>
            </div>
          </div>
        </Section>
      </main>
      {modal && (
        <div className="mback" onClick={() => setModal(null)}>
          <div className="mcard" role="dialog" aria-modal="true" aria-label={modal.title} onClick={e => e.stopPropagation()}>
            <button className="mx" aria-label="Close" onClick={() => setModal(null)}>✕</button>
            <span className="mlabel">{modal.label}</span>
            <h3>{modal.title}</h3>
            {modal.sub && <p className="msub">{modal.sub}</p>}
            {modal.text && <p>{modal.text}</p>}
            {modal.list && <ul>{modal.list.map(t => <li key={t}>{t}</li>)}</ul>}
            {modal.tags && modal.tags.length > 0 && <div className="tags">{modal.tags.map(t => <span key={t}>{t}</span>)}</div>}
          </div>
        </div>
      )}
    </>
  )
}
