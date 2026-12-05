import React from 'react'
import { collections, route } from './collections'
import { Photograph } from './Photography'
import './about.css'

const photographs = collections.flatMap(collection => collection.photos)
const findPhoto = id => photographs.find(photo => photo.id === id)

export default function About() {
  const hero = findPhoto(24)
  const details = [74, 71].map(findPhoto).filter(Boolean)
  return <article className="about-page">
    <section className="about-hero" aria-labelledby="about-intro">
      <div className="about-intro">
        <p className="about-kicker">Behind the lens</p>
        <h2 id="about-intro">Aaditya Shrivastava.</h2>
        <p className="about-lead">Finding stories in the things we often pass by.</p>
        <p>I am a photographer drawn to the relationship between light, people, places and the quieter details of everyday life. This portfolio brings together different ways of looking at the world, from fleeting moments on the street to the stillness of nature and architecture.</p>
        <p>Photography is a way for me to observe more closely, explore different perspectives and preserve moments that might otherwise go unnoticed.</p>
      </div>
      {hero && <figure className="about-feature"><Photograph photo={hero} priority sizes="(max-width: 760px) 100vw, 40vw" /><figcaption>From the portfolio · Architecture</figcaption></figure>}
    </section>
    <section className="about-chapter">
      <p className="about-kicker">01 / Perspective</p>
      <div><h2>More than a single genre.</h2><p>My work moves between wildlife, street and portrait photography, architecture, landscapes, live events and carefully observed objects. Each subject offers a different way to explore composition, atmosphere and timing.</p>
      <p>Rather than limiting this collection to one style, I want the images to reflect curiosity and the variety of moments that make me reach for a camera.</p></div>
    </section>
    <div className="about-diptych">{details.map(photo => <figure key={photo.id}><Photograph photo={photo} sizes="(max-width: 760px) 100vw, 40vw" /><figcaption>{photo.id === 74 ? 'Wildlife' : 'Landscapes'}</figcaption></figure>)}</div>
    <section className="about-chapter">
      <p className="about-kicker">02 / The approach</p>
      <div><h2>Observe. Compose. Capture.</h2><p>I am interested in the interplay of natural light, texture, geometry and expression. The aim is to let the subject guide the photograph, whether the frame is quiet, energetic, intimate or expansive.</p><a className="about-link" href={route('gallery')}>Explore the gallery <span aria-hidden="true">↗</span></a></div>
    </section>
    <section className="about-contact"><p className="about-kicker">03 / Connect</p><h2>Have something in mind?</h2><p>For photography enquiries, creative projects or collaborations, get in touch.</p><a className="about-link" href={route('contact')}>Contact me <span aria-hidden="true">↗</span></a></section>
  </article>
}
