import React, { useLayoutEffect, useRef, useState } from 'react'
import { asset, route } from './collections'

const gallerySizes = '(max-width: 600px) calc(100vw - 40px), (max-width: 760px) 46vw, (max-width: 1100px) 36vw, (max-width: 1650px) 26vw, 440px'

export function Photograph({ photo, sizes = gallerySizes, priority = false, viewer = false }) {
  const [failed, setFailed] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const variants = viewer ? photo.sources : photo.sources.slice(0, 2)
  const fallback = variants.at(-1)
  if (failed) {
    return <span className="image-error" role="img" aria-label={photo.alt}
      style={{ aspectRatio: photo.aspectRatio }}>Photograph unavailable</span>
  }
  return <img className={loaded ? 'photo is-loaded' : 'photo'} src={asset(fallback.path)}
    srcSet={variants.map(source => asset(source.path) + ' ' + source.width + 'w').join(', ')}
    sizes={sizes} width={photo.width} height={photo.height} alt={photo.alt}
    loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : 'auto'}
    decoding="async" onLoad={() => setLoaded(true)} onError={() => setFailed(true)} />
}

export function CollectionIndex({ collections }) {
  return <div className="selected-collections collection-index">
    {collections.map((collection, index) => <a className="selected-tile" href={route(collection.id)} key={collection.id}>
      <div className="selected-cover"><Photograph photo={collection.cover} priority={index < 3} /></div>
      <div className="collection-index-label">
        <h2>{collection.title}</h2>
        <span className="collection-count" style={{ display: 'block', marginTop: 4, color: 'var(--muted)', fontSize: '.875rem' }}>{collection.photos.length} photographs</span>
      </div>
    </a>)}
  </div>
}

export function Gallery({ photos, selected = false, collectionById }) {
  const [active, setActive] = useState(null)
  const opener = useRef(null)

  if (selected) {
    const featuredIds = [74, 4, 24, 71, 18, 53]
    return <div className="selected-collections">
      {featuredIds.map((id, index) => {
        const collection = [...collectionById.values()].find(item => item.photos.some(photo => photo.id === id))
        const photo = collection?.photos.find(item => item.id === id)
        if (!photo) return null
        return <a className="selected-tile" href={route(collection.id)} key={collection.id}>
          <div className="selected-cover"><Photograph photo={photo} priority={index < 3} /></div>
          <h2>{collection.title}</h2>
        </a>
      })}
    </div>
  }

  return <>
    <div className="gallery">
      {photos.map((photo, index) => {
        return <figure className="frame" key={photo.id} style={{ '--photo-ratio': photo.aspectRatio }}>
          <button type="button" className="photo-button" onClick={event => {
            opener.current = event.currentTarget
            setActive(index)
          }} aria-label={'View photograph: ' + photo.alt}>
            <Photograph photo={photo} sizes={gallerySizes}
              priority={selected || index < 3} />
          </button>
          {selected && <figcaption><a href={route(photo.collection)}>{collectionById.get(photo.collection).title}</a></figcaption>}
        </figure>
      })}
    </div>
    {active !== null && <Viewer photo={photos[active]} index={active} count={photos.length}
      opener={opener} close={() => setActive(null)}
      move={step => setActive(index => (index + step + photos.length) % photos.length)} />}
  </>
}

function Viewer({ photo, index, count, opener, close, move }) {
  const dialog = useRef(null)
  const closeButton = useRef(null)

  useLayoutEffect(() => {
    const node = dialog.current
    const trigger = opener.current
    node.showModal()
    document.body.classList.add('viewer-open')
    closeButton.current.focus()
    return () => {
      node.close()
      document.body.classList.remove('viewer-open')
      trigger?.focus({ preventScroll: true })
    }
  }, [opener])

  return <dialog ref={dialog} className="viewer" aria-label="Photograph viewer"
    onCancel={event => { event.preventDefault(); close() }}
    onKeyDown={event => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault()
        move(event.key === 'ArrowLeft' ? -1 : 1)
      }
      if (event.key === 'Tab') {
        const buttons = [...dialog.current.querySelectorAll('button')]
        const edge = event.shiftKey ? buttons[0] : buttons.at(-1)
        if (document.activeElement === edge) {
          event.preventDefault()
          const target = event.shiftKey ? buttons.at(-1) : buttons[0]
          target.focus()
        }
      }
    }}>
    <div className="viewer-top">
      <span aria-live="polite">{index + 1} / {count}</span>
      <button type="button" onClick={close} ref={closeButton}>Close <span aria-hidden="true">×</span></button>
    </div>
    <div className="viewer-image">
      <Photograph key={photo.id} photo={photo} sizes="(max-width: 760px) 100vw, 88vw" viewer priority />
    </div>
    <div className="viewer-controls">
      <button type="button" onClick={() => move(-1)}>Previous</button>
      <button type="button" onClick={() => move(1)}>Next</button>
    </div>
  </dialog>
}
