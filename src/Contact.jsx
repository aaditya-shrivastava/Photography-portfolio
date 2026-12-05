import React, { useState, useRef } from 'react'
import { collections } from './collections'
import { Photograph } from './Photography'
import { site } from './site'
import './contact.css'

const photos = collections.flatMap(c => c.photos)
const projects = [
  ['Portraits', 'Individual portraits and personal stories.'],
  ['Products & Details', 'Objects, products and creative compositions.'],
  ['Events & Culture', 'Live moments, performances and gatherings.'],
  ['Other Collaborations', 'Editorial and independent creative projects.'],
]
const links = [
  site.email && {label:site.email,url:'mailto:'+site.email},
  site.instagram && {label:'Instagram',url:site.instagram},
  ...site.profiles,
].filter(Boolean)

export default function Contact() {
  const hero = photos.find(p => p.id === 71)
  const detail = photos.find(p => p.id === 24)
  const [status, setStatus] = useState('idle')
  const sending = useRef(false)
  async function enquire(event) {
    event.preventDefault()
    if (!site.enquiryEndpoint || sending.current) return
    const form = event.currentTarget
    const fields = new FormData(form)
    fields.set('_subject', site.enquirySubject)
    sending.current = true
    setStatus('sending')
    try {
      const response = await fetch(site.enquiryEndpoint, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: fields,
      })
      if (!response.ok) throw new Error('Submission failed')
      form.reset()
      setStatus('success')
    } catch {
      setStatus('error')
    } finally {
      sending.current = false
    }
  }
  return <article className="contact-page">
    <section className="contact-hero">
      <div><p className="contact-kicker">Get in touch</p><h2>Let’s create<br/>together.</h2><p>Have a project, collaboration or an idea in mind? I’m open to meaningful photography opportunities and visual stories worth telling.</p></div>
      {hero && <figure><Photograph photo={hero} priority sizes="(max-width: 760px) 100vw, 45vw"/></figure>}
    </section>
    <section className="contact-chapter">
      <p className="contact-kicker">Photography &amp; collaborations</p><h2>Projects I’m open to.</h2>
      <div className="contact-projects">{projects.map(([title,description])=><div key={title}><h3>{title}</h3><p>{description}</p></div>)}</div>
    </section>
    <section className="contact-bottom">
      <div>{detail && <figure><Photograph photo={detail} sizes="(max-width: 760px) 100vw, 30vw"/></figure>}
      <p className="contact-kicker">Get in touch</p>
      {links.length ? <ul className="contact-links">{links.map(link=><li key={link.url}><a href={link.url}>{link.url === site.instagram && <svg aria-hidden="true" focusable="false" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{verticalAlign:"-0.2em",marginRight:"0.45em"}}><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.9" fill="currentColor" stroke="none"/></svg>}{link.label}</a></li>)}</ul> : <p>Contact details will be available here soon.</p>}</div>
      <form className="contact-form" onSubmit={enquire}>
        <p className="contact-kicker">Send an enquiry</p>
        <div className="contact-fields"><label>Name<input name="name" autoComplete="name" required/></label><label>Email<input name="email" type="email" autoComplete="email" required/></label></div>
        <label>Project type<select name="project" required defaultValue=""><option value="" disabled>Select a project type</option>{projects.map(([title])=><option key={title}>{title}</option>)}</select></label>
        <label>Message<textarea name="message" rows={5} required/></label>
        <button type="submit" disabled={!site.enquiryEndpoint || status === 'sending'}>{status === 'sending' ? 'Sending...' : 'Send Enquiry'} <span aria-hidden="true">↗</span></button>
        <p className="contact-note" role="status" aria-live="polite">{status === 'success' ? 'Thank you! Your enquiry has been submitted.' : status === 'error' ? 'Your enquiry could not be submitted. Please try again or contact me directly by email.' : !site.enquiryEndpoint ? 'Online enquiries are not available yet. Please contact me directly by email.' : 'Your enquiry will be sent directly. No email application is needed.'}</p>
      </form>
    </section>
  </article>
}
