export const scenes = import.meta.glob('./maps/*/local/scene.js')
export const pictures = import.meta.glob('./maps/*/local/*.webp', {
  eager: true,
  import: 'default',
  query: '?url',
})
