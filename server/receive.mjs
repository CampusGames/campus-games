import busboy from 'busboy'
import { createWriteStream } from 'node:fs'
import { pipeline, finished } from 'node:stream/promises'
import { join } from 'node:path'
import { maxBytes, maxFiles, storageName, submission } from '../src/core/submission.js'

export class Invalid extends Error {
  constructor(message, status = 400) {
    super(message)
    this.status = status
  }
}

// Reject mismatched headers before making an upload available for review.
// This is a type check only. Attachments remain untrusted and are never served inline.
function matches(ext, bytes) {
  const starts = (hex) => bytes.subarray(0, hex.length / 2).toString('hex') === hex
  const tag = (offset) => bytes.toString('latin1', offset, offset + 4)
  switch (ext) {
    case 'jpg':
    case 'jpeg':
      return starts('ffd8ff')
    case 'png':
      return starts('89504e470d0a1a0a')
    case 'webp':
      return tag(0) === 'RIFF' && tag(8) === 'WEBP'
    case 'pdf':
      return tag(0) === '%PDF' && bytes[4] === 45
    case 'webm':
      return starts('1a45dfa3')
    case 'heic':
    case 'heif':
      return tag(4) === 'ftyp' && /^(hei[cfsx]|mif1|msf1)$/.test(tag(8))
    case 'mov':
    case 'mp4':
      return tag(4) === 'ftyp' && /^(qt  |iso.|mp4.|avc1|M4V |MSNV|dash)/.test(tag(8))
  }
}

export async function receive(req, dir, maps, id) {
  if (req.destroyed) throw new Invalid('传输中断')
  let form
  try {
    if (!req.headers['content-type']?.startsWith('multipart/form-data')) throw Error()
    form = busboy({
      headers: req.headers,
      defParamCharset: 'utf8',
      limits: { files: maxFiles, fields: 1, fieldSize: 16384, fileSize: maxBytes + 1 },
    })
  } catch {
    throw new Invalid('需要上传表单')
  }
  let metadata, failure
  const files = []
  const writes = []
  const fail = (message) => (failure ??= new Invalid(message))
  form.on('fieldsLimit', () => fail('表单字段过多'))
  form.on('filesLimit', () => fail('每次最多上传 10 个文件'))
  form.on('field', (key, value, info) => {
    if (key !== 'submission' || info.valueTruncated) return fail('资料说明无效')
    try {
      metadata = JSON.parse(value)
    } catch {
      fail('资料说明格式错误')
    }
  })
  form.on('file', (key, stream, { filename }) => {
    let name
    try {
      if (key !== 'files' || !filename) throw Error('附件字段无效')
      name = storageName(files.length, filename)
    } catch (error) {
      fail(error.message)
      stream.on('error', () => fail('传输中断')).resume()
      return
    }
    const file = { name: filename, size: 0 }
    files.push(file)
    let header = Buffer.alloc(0)
    stream.on('data', (chunk) => {
      if (header.length < 12) header = Buffer.concat([header, chunk.subarray(0, 12 - header.length)])
      file.size += chunk.length
    })
    stream.on('end', () => {
      if (!matches(name.split('.')[1], header)) fail('文件内容与格式不符，请检查附件')
    })
    const target = join(dir, name)
    writes.push(
      pipeline(stream, createWriteStream(target, { flags: 'wx', mode: 0o600 })).catch((error) => {
        failure ??= error
        form.destroy(error)
      }),
    )
  })
  const abort = () => form.destroy(new Invalid('传输中断'))
  req.on('aborted', abort)
  req.on('error', abort)
  try {
    await finished(req.pipe(form))
  } catch {
    failure ??= new Invalid('上传不完整，请重试')
  } finally {
    req.off('aborted', abort)
    req.off('error', abort)
    await Promise.all(writes)
  }
  if (failure) throw failure
  const map = maps.get(metadata?.map)
  if (!map || !['standard', 'local'].includes(metadata.variant)) throw new Invalid('校园或版本无效')
  try {
    return submission({ ...map, local: metadata.variant === 'local' }, metadata, files, id)
  } catch (error) {
    throw new Invalid(error.message)
  }
}
