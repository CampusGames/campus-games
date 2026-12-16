export function download(name, data) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(data)
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 30000)
}
export const downloadJSON = (name, object) =>
  download(name, new Blob([JSON.stringify(object, null, 2)], { type: 'application/json' }))
