import { downloadZip } from 'client-zip'
import { importReview, exportReview, variant } from './review.js'

export const maxFiles = 10
export const maxBytes = 100 * 1024 * 1024
export const extensions = ['jpg', 'jpeg', 'png', 'webp', 'heic', 'heif', 'mp4', 'mov', 'webm', 'pdf']

export function extension(name) {
  const ext = /\.([a-z0-9]+)$/i.exec(name)?.[1].toLowerCase()
  if (!extensions.includes(ext)) throw Error('请使用支持的照片、视频或 PDF 文件')
  return ext
}

export function storageName(index, name) {
  return String(index + 1).padStart(2, '0') + '.' + extension(name)
}

export function checkFiles(files) {
  if (files.length > maxFiles) throw Error('每次最多添加 10 个文件')
  let total = 0
  for (const file of files) {
    extension(file.name)
    if (!file.size) throw Error('无法添加空文件')
    total += file.size
  }
  if (total > maxBytes) throw Error('资料合计不能超过 100 MB，请分批提交')
}

// A suggestion always includes one location and camera view. Attachments are optional.
export function submission(map, data, files, id) {
  checkFiles(files)
  if (data?.map !== map.id || data.variant !== variant(map) || data.mapVersion !== map.version)
    throw Error('校园或版本不匹配，请刷新地图')
  if (files.length && data.consent !== true) throw Error('请确认资料来源和隐私')
  if (!['scene', 'minimap', 'note'].includes(data.source)) throw Error('选点方式无效')
  const [note] = importReview(map, exportReview(map, [{ ...data.note, id, done: false }]))
  if (!note.area) note.area = data.source === 'minimap' ? '小地图选点' : '三维场景选点'
  const { x, z, size } = map.bounds
  if (Math.max(Math.abs(note.point[0] - x), Math.abs(note.point[2] - z)) > size / 2)
    throw Error('标记在校园范围外，请重新选点')
  return {
    version: 1,
    id,
    createdAt: new Date().toISOString(),
    campus: map.name,
    map: map.id,
    mapVersion: map.version,
    variant: variant(map),
    source: data.source,
    consent: files.length > 0,
    note,
    files: files.map(({ name, size }, i) => ({
      name: storageName(i, name),
      originalName: name.slice(0, 255),
      size,
    })),
  }
}

export function submissionZip(entry, fileAt) {
  const map = { id: entry.map, local: entry.variant === 'local' }
  function* contents() {
    yield { name: 'submission.json', input: JSON.stringify(entry, null, 2) }
    yield { name: 'review.json', input: JSON.stringify(exportReview(map, [entry.note]), null, 2) }
    for (const [i, file] of entry.files.entries())
      yield { name: 'files/' + file.name, input: fileAt(file.name, i), size: file.size }
  }
  return downloadZip(contents())
}
