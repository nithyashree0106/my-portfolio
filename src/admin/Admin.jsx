import { useState } from 'react'
import content from '../content.json'

const clone = o => JSON.parse(JSON.stringify(o))
const strs = a => a.map(s => s.trim()).filter(Boolean)

function Field({ label, value, onChange, area }) {
  const P = area ? 'textarea' : 'input'
  return <label className="f"><span>{label}</span><P value={value} rows={area ? 5 : undefined} onChange={e => onChange(e.target.value)} /></label>
}

function List({ title, items, set }) {
  return (
    <div className="sub">
      <h4>{title}</h4>
      {items.map((v, i) => (
        <div className="line" key={i}>
          <input value={v} onChange={e => set(items.map((x, j) => (j === i ? e.target.value : x)))} />
          <button className="x" title="Remove" onClick={() => set(items.filter((_, j) => j !== i))}>✕</button>
        </div>
      ))}
      <button className="add" onClick={() => set([...items, ''])}>+ Add</button>
    </div>
  )
}

const Card = ({ title, children }) => <section className="card"><h3>{title}</h3>{children}</section>

export default function Admin() {
  const [d, setD] = useState(() => clone(content))
  const [msg, setMsg] = useState('')
  const up = (k, v) => setD(p => ({ ...p, [k]: v }))
  const link = (k, v) => setD(p => ({ ...p, links: { ...p.links, [k]: v } }))
  const proj = (i, k, v) => up('projects', d.projects.map((p, j) => (j === i ? { ...p, [k]: v } : p)))
  const edu = (i, k, v) => up('education', d.education.map((r, j) => (j === i ? r.map((c, m) => (m === k ? v : c)) : r)))

  const clean = () => ({
    ...d,
    skills: strs(d.skills), learning: strs(d.learning), certs: strs(d.certs),
    strengths: strs(d.strengths), languages: strs(d.languages), hobbies: strs(d.hobbies),
    education: d.education.filter(r => r[0].trim() || r[1].trim()),
    projects: d.projects.filter(p => p.title.trim()).map(p => ({ ...p, tech: strs(p.tech), points: strs(p.points) })),
  })

  const save = async () => {
    setMsg('Saving…')
    try {
      const r = await fetch('/__save', { method: 'POST', body: JSON.stringify(clean(), null, 2) })
      setMsg(r.ok ? 'Saved ✓  Your site is updated.' : 'Save failed. Run this with npm run admin.')
    } catch { setMsg('Save failed. Run this with npm run admin.') }
  }
  const backup = () => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([JSON.stringify(clean(), null, 2)], { type: 'application/json' }))
    a.download = 'content-backup.json'; a.click()
  }

  return (
    <>
      <header className="top">
        <b>Admin Dashboard</b>
        <span className="msg">{msg}</span>
        <div>
          <a href="/" target="_blank" rel="noreferrer">View site</a>
          <button onClick={backup}>Download backup</button>
          <button className="save" onClick={save}>Save changes</button>
        </div>
      </header>

      <main className="wrap">
        <Card title="Profile">
          <Field label="Name" value={d.name} onChange={v => up('name', v)} />
          <Field label="Location" value={d.location} onChange={v => up('location', v)} />
          <Field label="Email" value={d.email} onChange={v => up('email', v)} />
          <Field label="GitHub link" value={d.links.github} onChange={v => link('github', v)} />
          <Field label="LinkedIn link" value={d.links.linkedin} onChange={v => link('linkedin', v)} />
        </Card>

        <Card title="About me"><Field label="About text" area value={d.about} onChange={v => up('about', v)} /></Card>

        <Card title="Education">
          {d.education.map((r, i) => (
            <div className="line4" key={i}>
              {r.map((v, k) => <input key={k} placeholder={['Degree', 'College / school', 'Year (optional)', 'Score (optional)'][k]} value={v} onChange={e => edu(i, k, e.target.value)} />)}
              <button className="x" onClick={() => up('education', d.education.filter((_, j) => j !== i))}>✕</button>
            </div>
          ))}
          <button className="add" onClick={() => up('education', [...d.education, ['', '', '', '']])}>+ Add education</button>
        </Card>

        <Card title="Skills"><List title="Technical skills" items={d.skills} set={v => up('skills', v)} /><List title="Skills I'm currently adding" items={d.learning} set={v => up('learning', v)} /></Card>

        <Card title="Projects">
          {d.projects.map((p, i) => (
            <div className="proj" key={i}>
              <div className="hd"><h4>Project {i + 1}</h4><button className="del" onClick={() => up('projects', d.projects.filter((_, j) => j !== i))}>Delete project</button></div>
              <Field label="Short name" value={p.short} onChange={v => proj(i, 'short', v)} />
              <Field label="Type (e.g. Web portal)" value={p.type} onChange={v => proj(i, 'type', v)} />
              <Field label="Full title" value={p.title} onChange={v => proj(i, 'title', v)} />
              <Field label="GitHub link (leave empty to hide button)" value={p.github} onChange={v => proj(i, 'github', v)} />
              <Field label="Live demo link (leave empty to hide button)" value={p.demo} onChange={v => proj(i, 'demo', v)} />
              <List title="Description points" items={p.points} set={v => proj(i, 'points', v)} />
              <List title="Tools used" items={p.tech} set={v => proj(i, 'tech', v)} />
            </div>
          ))}
          <button className="add" onClick={() => up('projects', [...d.projects, { short: '', type: '', title: '', github: '', demo: '', tech: [], points: [] }])}>+ Add project</button>
        </Card>

        <Card title="Certifications"><List title="Certifications" items={d.certs} set={v => up('certs', v)} /></Card>
        <Card title="Leadership">
          <Field label="Position" value={d.leadership[0]} onChange={v => up('leadership', [v, d.leadership[1]])} />
          <Field label="Description" area value={d.leadership[1]} onChange={v => up('leadership', [d.leadership[0], v])} />
        </Card>
        <Card title="Core strengths"><List title="Strengths" items={d.strengths} set={v => up('strengths', v)} /></Card>
        <Card title="Languages"><List title="Languages" items={d.languages} set={v => up('languages', v)} /></Card>
        <Card title="Hobbies"><List title="Hobbies" items={d.hobbies} set={v => up('hobbies', v)} /></Card>
      </main>
    </>
  )
}
