import inventory from './photo-inventory.json'

const byId = new Map(inventory.photos.map(photo => [photo.id, photo]))

export const selectedWorks = inventory.home.map(id => byId.get(id))
export const collections = inventory.collections.map(collection => {
  const photos = inventory.photos
    .filter(photo => photo.collection === collection.id)
    .sort((a, b) => a.order - b.order)
  return { ...collection, photos, cover: photos.find(photo => photo.coverEligible) }
})

export const asset = path => import.meta.env.BASE_URL + path
export const route = id => id === 'home' ? '#/' : '#/' + id
