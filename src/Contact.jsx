import React from 'react'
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
  function enquire(event) {
    event.preventDefault()
    if (!site.email) return
    const fields = new FormData(event.currentTarget)
    const body = ['Name: '+fields.get('name'), 'Email: '+fields.get('email'), 'Project: '+fields.get('project'), '', fields.get('message')].join('\n')
    window.location.href = 'mailto:'+site.email+'?subject='+encodeURIComponent(site.enquirySubject)+'&body='+encodeURIComponent(body)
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
      {links.length ? <ul className="contact-links">{links.map(link=><li key={link.url}><a href={link.url}>{link.label}</a></li>)}</ul> : <p>Contact details will be available here soon.</p>}</div>
      <form className="contact-form" onSubmit={enquire}>
        <p className="contact-kicker">Send an enquiry</p>
        <div className="contact-fields"><label>Name<input name="name" autoComplete="name" required/></label><label>Email<input name="email" type="email" autoComplete="email" required/></label></div>
        <label>Project type<select name="project" required defaultValue=""><option value="" disabled>Select a project type</option>{projects.map(([title])=><option key={title}>{title}</option>)}</select></label>
        <label>Message<textarea name="message" rows={5} required/></label>
        <button type="submit" disabled={!site.email}>Open email draft <span aria-hidden="true">↗</span></button>
        <p className="contact-note">{site.email ? 'Opens your email application. Nothing is sent automatically.' : 'Enquiries are not enabled yet. A contact email must be configured first.'}</p>
      </form>
    </section>
  </article>
}
