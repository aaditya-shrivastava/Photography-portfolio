import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { asset, collections, route, selectedWorks } from './collections'
import { CollectionIndex, Gallery } from './Photography'
import { site } from './site'
import FilterableGallery from './FilterableGallery'
import './style.css'

const collectionById = new Map(collections.map(collection => [collection.id, collection]))
const pages = {
  home: 'Selected Works',
  photography: 'Collections',
  gallery: 'Gallery',
  about: 'About',
  contact: 'Contact',
}

function readRoute() {
  const id = location.hash.replace(/^#\/?/, '')
  return id === '' || id === 'selected' ? 'home' : id
}

function Sidebar({ page, menu, setMenu }) {
  const link = (id, label) => <a key={id} href={route(id)}
    aria-current={page === id ? 'page' : undefined} onClick={() => setMenu(false)}>{label}</a>

  return <header className="sidebar">
    <a className="wordmark" href={route('home')} aria-label={site.name + ' — Selected Works'} onClick={() => setMenu(false)}>
      Aaditya<br />Shrivastava
      <span>{site.title}</span>
    </a>
    <button className="menu-toggle" type="button" aria-expanded={menu} aria-controls="site-nav"
      onClick={() => setMenu(!menu)}>{menu ? 'Close menu' : 'Menu'}</button>
    <nav className={menu ? 'navigation is-open' : 'navigation'} aria-label="Main" id="site-nav">
      {link('home', pages.home)}
      {link('photography', pages.photography)}
      {link('gallery', pages.gallery)}
      <div className="subnav">{collections.map(collection => link(collection.id, collection.title))}</div>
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
  const album = collectionById.get(page)
  const title = album?.title ?? (Object.hasOwn(pages, page) ? pages[page] : 'Page not found')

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
    const description = album?.description ?? ({
      about: 'About Aaditya Shrivastava and the photography in this portfolio.',
      contact: 'Photography enquiries and social profiles for Aaditya Shrivastava.',
      photography: 'Browse the photography collections of Aaditya Shrivastava.',
      gallery: 'Explore the complete curated photography gallery of Aaditya Shrivastava.',
    })[page] ?? site.description
    const fullTitle = title + ' | ' + site.name
    const photo = album?.cover ?? selectedWorks[0]
    const share = photo.sources[1] ?? photo.sources[0]
    document.title = fullTitle
    for (const [selector, value] of [
      ['name="description"', description],
      ['property="og:title"', fullTitle],
      ['property="og:description"', description],
      ['property="og:image"', new URL(asset(share.path), location.href).href],
      ['property="og:image:alt"', photo.alt],
    ]) document.querySelector('meta[' + selector + ']').content = value
  }, [album, page, title])

  return <>
    <a className="skip" href="#main" onClick={event => {
      event.preventDefault()
      main.current.focus()
    }}>Skip to content</a>
    <Sidebar page={page} menu={menu} setMenu={setMenu} />
    <main ref={main} tabIndex={-1} id="main">
      {album && <a className="breadcrumb" href={route('photography')}>All collections</a>}
      <div className="page-heading">
        <h1>{title}</h1>
        {page === 'home' && <a href={route('photography')}>View collections</a>}
      </div>
      {album && <p className="intro">{album.description}</p>}
      {page === 'home' && <Gallery key={page} photos={selectedWorks} selected collectionById={collectionById} />}
      {album && <Gallery key={album.id} photos={album.photos} />}
      {page === 'photography' && <CollectionIndex collections={collections} />}
      {page === 'gallery' && <FilterableGallery />}
      {page === 'about' && <section className="information">
        <h2>{site.name}</h2>
        <p>{site.biography || 'Aaditya Shrivastava’s photography portfolio brings together wildlife, street scenes, built spaces, landscapes, live performance and still life.'}</p>
      </section>}
      {page === 'contact' && <Contact />}
      {title === 'Page not found' && <a href={route('home')}>Return to Selected Works</a>}
      {(album || page === 'home') && <div className="page-end">
        <a href={route(album ? collections[(collections.indexOf(album) + 1) % collections.length].id : 'photography')}>
          {album ? 'Next collection: ' + collections[(collections.indexOf(album) + 1) % collections.length].title : 'Explore all collections'}
        </a>
      </div>}
    </main>
  </>
}

createRoot(document.getElementById('root')).render(<App />)
