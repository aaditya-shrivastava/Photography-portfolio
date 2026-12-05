import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { asset, collections, route, selectedWorks } from './collections'
import { site } from './site'
import FilterableGallery from './FilterableGallery'
import About from './About'
import Contact from './Contact'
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

function Header({ page, menu, setMenu }) {
  const link = (id, label) => <a key={id} href={route(id)}
    aria-current={page === id ? 'page' : undefined} onClick={() => setMenu(false)}>{label}</a>

  return <header className="topbar">
    <a className="wordmark" href={route('gallery')} aria-label={site.name + ' — Gallery'} onClick={() => setMenu(false)}>
      <span className="brand-name">Aaditya Shrivastava</span>
      <span className="brand-subtitle">{site.title}</span>
    </a>
    <button className="menu-toggle" type="button" aria-expanded={menu} aria-controls="site-nav"
      onClick={() => setMenu(!menu)}>{menu ? 'Close menu' : 'Menu'}</button>
    <nav className={menu ? 'navigation is-open' : 'navigation'} aria-label="Main" id="site-nav">
      {link('gallery', pages.gallery)}
      {link('about', pages.about)}
      {link('contact', pages.contact)}
    </nav>
  </header>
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
      contact: 'Photography enquiries and creative collaborations with Aaditya Shrivastava.',
      about: 'About Aaditya Shrivastava and the photography in this portfolio.',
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
    <Header page={page} menu={menu} setMenu={setMenu} />
    <main ref={main} tabIndex={-1} id="main">
      <div className="page-heading">
        <h1>{title}</h1>
      </div>
      {page === 'gallery' && <FilterableGallery />}
      {page === 'about' && <About />}
      {page === 'contact' && <Contact />}
      {title === 'Page not found' && <a href={route('gallery')}>Return to Gallery</a>}
    </main>
    <footer className="site-footer">© {site.name}</footer>
  </>
}

createRoot(document.getElementById('root')).render(<App />)
