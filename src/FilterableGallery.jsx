import React, { useState } from 'react'
import { collections } from './collections'
import { Gallery } from './Photography'
import './filterable-gallery.css'

const photos = collections.flatMap(collection => collection.photos)
const unique = [...new Map(photos.map(photo => [photo.id, photo])).values()]
const people = new Set([4,6,12,13,15,20,27,38,51,52,55,62,9,18,31,37,40,41,45])
const products = new Set([56,60])
const filters = [
  ['All', () => true],
  ['Wildlife', p => p.collection === 'wildlife'],
  ['Street Photography', p => p.collection === 'street'],
  ['People Photography', p => people.has(p.id)],
  ['Architecture', p => p.collection === 'architecture'],
  ['Landscapes', p => p.collection === 'landscape'],
  ['Events & Culture', p => p.collection === 'stage'],
  ['Product Photography', p => products.has(p.id)],
  ['Objects & Details', p => p.collection === 'still-life' && !products.has(p.id)],
]

export default function FilterableGallery() {
  const [active, setActive] = useState('All')
  const matches = filters.find(([label]) => label === active)[1]
  const ordered = active === 'All' ? unique : [...unique.filter(matches), ...unique.filter(p => !matches(p))]
  return <section className="filterable-gallery" aria-label="Complete photography gallery">
    <div className="gallery-filters" role="group" aria-label="Prioritize photographs by category">
      {filters.map(([label]) => <button key={label} type="button"
        aria-pressed={active === label} onClick={() => setActive(label)}>{label}</button>)}
    </div>
    <p className="filter-status" aria-live="polite">{active === 'All' ? 'All photographs' : active + ' photographs first — full gallery below'}</p>
    <div className="filter-results" key={active}>
      <Gallery photos={ordered} />
    </div>
  </section>
}
