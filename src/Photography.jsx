import React, { useLayoutEffect, useRef, useState } from 'react'
import { asset, route } from './collections'

const gallerySizes = '(max-width: 600px) calc(100vw - 40px), (max-width: 760px) 46vw, (max-width: 1650px) 38vw, 620px'
const leadSizes = '(max-width: 760px) calc(100vw - 40px), (max-width: 1650px) 78vw, 1240px'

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
  return <div className="collection-grid">
    {collections.map((collection, index) => <a className="collection" href={route(collection.id)} key={collection.id}>
      <div className="cover"><Photograph photo={collection.cover} priority={index === 0} /></div>
      <div className="collection-label"><h2>{collection.title}</h2><span>{collection.photos.length} photographs</span></div>
    </a>)}
  </div>
}

export function Gallery({ photos, selected = false, collectionById }) {
  const [active, setActive] = useState(null)
  const opener = useRef(null)

  return <>
    <div className={selected ? 'gallery selected-gallery' : 'gallery'}>
      {photos.map((photo, index) => {
        const lead = selected && (index === 0 || index === 5)
        return <figure className={lead ? 'frame wide' : 'frame'} key={photo.id} style={{ '--photo-ratio': photo.aspectRatio }}>
          <button type="button" className="photo-button" onClick={event => {
            opener.current = event.currentTarget
            setActive(index)
          }} aria-label={'View photograph: ' + photo.alt}>
            <Photograph photo={photo} sizes={lead ? leadSizes : gallerySizes}
              priority={index === 0} viewer={lead} />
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
