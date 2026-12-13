import React, { useState } from 'react'
import { collections } from './collections'
import { Gallery } from './Photography'
import './filterable-gallery.css'

const people = new Set([4,6,12,13,15,20,27,38,51,52,55,62,9,18,31,37,40,41,45])
const products = new Set([56,60])
const culture = new Set([29,37])
const monochrome = new Set([4, 11, 12, 13, 36, 43, 44])
const filters = [
  ['All', () => true],
  ['Wildlife', p => p.collection === 'wildlife' || p.id === 63],
  ['Street', p => p.collection === 'street' && p.id !== 63 && !monochrome.has(p.id)],
  ['Portrait', p => people.has(p.id)],
  ['Architecture', p => p.collection === 'architecture'],
  ['Landscapes', p => p.collection === 'landscape'],
  ['Events', p => p.collection === 'stage' && !culture.has(p.id)],
  ['Culture', p => culture.has(p.id)],
  ['Product', p => products.has(p.id)],
  ['Monochrome', p => monochrome.has(p.id)],
]

// Interleave collections deterministically so the full gallery stays mixed and stable.
const mixed = [];
const groups = collections.map(c => c.photos);
const seen = new Set();
for (let i = 0; i < Math.max(0, ...groups.map(g => g.length)); i++) {
  for (const group of groups) {
    const photo = group[i];
    if (photo && !seen.has(photo.id)) { mixed.push(photo); seen.add(photo.id); }
  }
}

export default function FilterableGallery() {
  const [active, setActive] = useState('All')
  const matches = filters.find(([label]) => label === active)[1]
  const filtered = active === 'All' ? [] : mixed.filter(matches)
  return <section className="filterable-gallery" aria-label="Complete photography gallery">
    <div className="gallery-filters" role="group" aria-label="Filter photographs by category">
      {filters.map(([label]) => <button key={label} type="button"
        aria-pressed={active === label} onClick={() => setActive(label)}>{label === 'All' ? 'All Photos' : label}</button>)}
    </div>
    <p className="filter-status" role="status">{active === 'All' ? mixed.length + ' photographs' : filtered.length + ' matching photographs'}</p>
    {active !== 'All' && <section className="filter-results" key={active} aria-label={active + ' photographs'}>
      <div className="gallery-section-heading">
        <h2>{active} <span>{filtered.length} photos</span></h2>
        <button type="button" className="clear-filter" onClick={() => setActive('All')}>Clear filter ×</button>
      </div>
      {filtered.length ? <Gallery photos={filtered} /> : <p>No photographs in this category yet.</p>}
    </section>}
    <section className="complete-gallery" aria-label="All photographs">
      {active !== 'All' && <div className="gallery-section-heading"><h2>All Photos <span>{mixed.length} photos</span></h2></div>}
      <Gallery photos={mixed} />
    </section>
  </section>
}
