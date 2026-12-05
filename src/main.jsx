import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { asset, collections, route, selectedWorks } from './collections'
import { site } from './site'
import FilterableGallery from './FilterableGallery'
import './style.css'

const collectionById = new Map(collections.map(collection => [collection.id, collection]))
const pages = {
  gallery: 'Gallery',
  about: 'About',
  contact: 'Contact',
}

function readRoute() {
  const id = location.hash.replace(/^#\/?/, '')
  return ['', 'home', 'selected', 'photography'].includes(id) || collectionById.has(id) ? 'gallery' : id
}

function Sidebar({ page, menu, setMenu }) {
  const link = (id, label) => <a key={id} href={route(id)}
    aria-current={page === id ? 'page' : undefined} onClick={() => setMenu(false)}>{label}</a>

  return <header className="sidebar">
    <a className="wordmark" href={route('gallery')} aria-label={site.name + ' — Gallery'} onClick={() => setMenu(false)}>
      Aaditya<br />Shrivastava
      <span>{site.title}</span>
    </a>
    <button className="menu-toggle" type="button" aria-expanded={menu} aria-controls="site-nav"
      onClick={() => setMenu(!menu)}>{menu ? 'Close menu' : 'Menu'}</button>
    <nav className={menu ? 'navigation is-open' : 'navigation'} aria-label="Main" id="site-nav">
      {link('gallery', pages.gallery)}
      {link('about', pages.about)}
      {link('contact', pages.contact)}
    </nav>
    <small className="copyright">© {site.name}</small>
  </header>
}

function Contact() {
  const links = [
    site.email && { label: site.email, url: 'mailto:' + site.email + '?subject=' + encodeURIComponent(site.enquirySubject) },
    site.instagram && { label: 'Instagram', url: site.instagram },
    ...site.profiles,
  ].filter(Boolean)
  return <section className="information">
    <h2>Photography enquiries</h2>
    {links.length ? <ul>{links.map(link => <li key={link.url}><a href={link.url}>{link.label}</a></li>)}</ul>
      : <p>Contact details will be added here.</p>}
  </section>
}

function App() {
  const [page, setPage] = useState(readRoute)
  const [menu, setMenu] = useState(false)
  const main = useRef(null)
  const title = Object.hasOwn(pages, page) ? pages[page] : 'Page not found'

  useEffect(() => {
    const update = () => {
      setPage(readRoute())
      setMenu(false)
      window.scrollTo(0, 0)
      main.current.focus({ preventScroll: true })
    }
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])

  useEffect(() => {
    const description = ({
      about: 'About Aaditya Shrivastava and the photography in this portfolio.',
      contact: 'Photography enquiries and social profiles for Aaditya Shrivastava.',
      gallery: 'Explore the complete curated photography gallery of Aaditya Shrivastava.',
    })[page] ?? site.description
    const fullTitle = title + ' | ' + site.name
    const photo = selectedWorks[0]
    const share = photo.sources[1] ?? photo.sources[0]
    document.title = fullTitle
    for (const [selector, value] of [
      ['name="description"', description],
      ['property="og:title"', fullTitle],
      ['property="og:description"', description],
      ['property="og:image"', new URL(asset(share.path), location.href).href],
      ['property="og:image:alt"', photo.alt],
    ]) document.querySelector('meta[' + selector + ']').content = value
  }, [page, title])

  return <>
    <a className="skip" href="#main" onClick={event => {
      event.preventDefault()
      main.current.focus()
    }}>Skip to content</a>
    <Sidebar page={page} menu={menu} setMenu={setMenu} />
    <main ref={main} tabIndex={-1} id="main">
      <div className="page-heading">
        <h1>{title}</h1>
      </div>
      {page === 'gallery' && <FilterableGallery />}
      {page === 'about' && <section className="information">
        <h2>{site.name}</h2>
        <p>{site.biography || 'Aaditya Shrivastava’s photography portfolio brings together wildlife, street scenes, built spaces, landscapes, live performance and still life.'}</p>
      </section>}
      {page === 'contact' && <Contact />}
      {title === 'Page not found' && <a href={route('gallery')}>Return to Gallery</a>}
    </main>
  </>
}

createRoot(document.getElementById('root')).render(<App />)
