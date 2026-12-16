import { categories, variant } from '../core/review.js'
import { checkFiles, extensions, submission, submissionZip } from '../core/submission.js'
import { $, icon, esc } from './icons.js'
import './materials.css'

function destination() {
  if (location.protocol === 'file:') return
  if (import.meta.env.DEV || import.meta.env.MODE === 'localweb') {
    if (['127.0.0.1', 'localhost', '[::1]'].includes(location.hostname))
      return { url: '/api/submissions', label: '本机收件箱，仅保存在这台电脑' }
    return
  }
  if (import.meta.env.MODE !== 'production' || !import.meta.env.VITE_SUBMISSIONS_URL) return
  if (!URL.canParse(import.meta.env.VITE_SUBMISSIONS_URL)) return
  const url = new URL(import.meta.env.VITE_SUBMISSIONS_URL)
  if (url.protocol === 'https:' && !url.username && !url.password)
    return { url: url.href, label: '维护者收件箱 · ' + url.host }
}

function upload(target, data, files, status, signal) {
  const body = new FormData()
  body.append('submission', JSON.stringify(data))
  for (const file of files) body.append('files', file)
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest()
    request.open('POST', target)
    request.responseType = 'json'
    request.timeout = 300000
    request.upload.onprogress = (event) => {
      if (event.lengthComputable)
        status.textContent = '正在上传 ' + Math.round((event.loaded / event.total) * 100) + '%'
    }
    request.onload = () => {
      if (request.status === 201 && request.response?.id) resolve(request.response.id)
      else reject(Error(request.response?.error || '收件失败，请重试或导出 ZIP'))
    }
    request.onabort =
      request.ontimeout =
      request.onerror =
        () => reject(Error('未收到回执，请检查网络后重试或导出 ZIP'))
    signal.addEventListener('abort', () => request.abort(), { once: true })
    request.send(body)
  })
}

function nearby(map, point) {
  let best = 15
  let name = ''
  for (const place of map.places) {
    const distance = Math.hypot(...place.target.map((v, i) => v - point[i]))
    if (distance < best) {
      best = distance
      name = place.name
    }
  }
  return name
}

function showPin(map, point) {
  const preview = $('.pin-preview')
  const url = map.picture('overview')
  if (!url) return
  const { x, z, size } = map.bounds
  const image = new Image()
  image.alt = ''
  image.src = url
  image.style.width = Math.max(180, size * 0.85) + 'px'
  const dx = 50 + (100 * (point[0] - x)) / size
  const dy = 50 + (100 * (point[2] - z)) / size
  image.style.transform = 'translate(' + -dx + '%, ' + -dy + '%)'
  preview.prepend(image)
}

const sizeLabel = (bytes) =>
  bytes < 1024 ** 2
    ? Math.max(1, Math.ceil(bytes / 1024)) + ' KB'
    : (bytes / 1024 ** 2).toFixed(1) + ' MB'

export function materials(app, note, download, saveNote) {
  const { map } = app.view
  const target = destination()
  const source = note.source || (note.id ? 'note' : 'scene')
  const files = []
  const coords = note.point.map((v, i) => 'XYZ'[i] + ' ' + v.toFixed(1)).join('　')
  const where = source === 'minimap' ? '小地图 · 地面高度' : '三维标注'
  app.dialog(
    note.id ? '编辑本机标注' : '提出修改建议',
    `
    <form id="materials">
      <div class="pin-summary">
        <div class="pin-preview">${icon('pin')}</div>
        <div><strong>${esc(map.name)}</strong><small>${where} · ${map.local ? '本机模型' : '公开模型'}</small>
        <output>${coords} m</output></div>
      </div>
      <fieldset>
        <div class="material-fields">
          <label>具体位置<input id="area" type="text" required maxlength="80" placeholder="如 C2 楼三层电梯厅" value="${esc(note.area || nearby(map, note.point))}"></label>
          <label>问题类型<select id="material-category">${categories.map((c) => '<option ' + (note.category === c ? 'selected' : '') + '>' + c + '</option>').join('')}</select></label>
        </div>
        <label>需要怎样修改？
          <textarea id="description" required maxlength="800" placeholder="描述实景与模型的差别。可注明照片方向、视频时间点或图纸页码。">${esc(note.text || '')}</textarea>
        </label>
        ${note.id ? '<label class="note-state">已修正<input id="done" type="checkbox" ' + (note.done ? 'checked' : '') + '></label>' : ''}
        <div>
          <input id="attachments" type="file" multiple hidden accept="${extensions.map((ext) => '.' + ext).join(',')}">
          <button type="button" id="choose-files">
            ${icon('upload')}<span>添加照片、视频或 PDF 图纸<small>点击或拖入 · 最多 10 个文件，合计 100 MB</small></span>
          </button>
          <div id="attachment-list"></div>
          <small id="file-total" hidden></small>
        </div>
        <label class="consent" hidden><input type="checkbox" id="consent" required disabled>
          <span>我有权提供这些资料，已去除人脸、车牌、定位信息和敏感内容，同意维护者仅用于参考改图。</span>
        </label>
      </fieldset>
      <p class="destination">${target ? '提交至' + esc(target.label) + '。' : '当前未连接收件服务。导出后请将 ZIP 私下交给维护者。'}<span hidden>原文件将保留元数据。</span></p>
      <p role="status" id="transfer" hidden></p>
      <div class="actions">
        <button type="button" id="save">${icon('save')}${note.id ? '保存标注' : '仅保存标注'}</button>
        <button type="submit" id="export-materials" ${target ? 'hidden' : 'class="blue" disabled'}>${icon('download')}导出 ZIP</button>
        ${target ? '<button type="submit" class="blue" id="send-materials" disabled>' + icon('upload') + '提交资料</button>' : ''}
      </div>
    </form>`,
  )
  showPin(map, note.point)
  const dialog = $('#dialog')
  const form = $('#materials')
  const picker = $('#attachments')
  const zone = $('#choose-files')
  const status = $('#transfer')
  const list = $('#attachment-list')
  const summary = $('#file-total')
  const save = $('#save')
  const consent = $('#consent')
  const area = $('#area')
  const description = $('#description')
  const controller = new AbortController()
  dialog.addEventListener(
    'close',
    () => {
      controller.abort()
      form.remove()
    },
    { once: true },
  )

  function message(text, error = false) {
    status.hidden = !text
    status.textContent = text
    status.classList.toggle('error', error)
  }
  function render() {
    list.replaceChildren()
    const attached = files.length > 0
    summary.hidden = !attached
    save.hidden = attached
    if ($('#done')) $('.note-state').hidden = attached
    $('.consent').hidden = $('.destination span').hidden = !attached
    consent.disabled = !attached
    consent.checked = false
    $('#export-materials').hidden = !!target && !attached
    form.querySelectorAll('button[type="submit"]').forEach((button) => (button.disabled = !attached))
    summary.textContent =
      '已选 ' + files.length + ' 个文件 · ' + sizeLabel(files.reduce((n, f) => n + f.size, 0))
    files.forEach((file, i) => {
      const row = document.createElement('div')
      row.innerHTML = `<span>${esc(file.name)}</span><span>${sizeLabel(file.size)}</span>
        <button type="button" aria-label="移除 ${esc(file.name)}">${icon('close')}</button>`
      row.querySelector('button').onclick = () => {
        files.splice(i, 1)
        message('')
        render()
      }
      list.append(row)
    })
  }
  function add(incoming) {
    if (!incoming.length || zone.matches(':disabled')) return
    try {
      checkFiles([...files, ...incoming])
      files.push(...incoming)
      message('')
      render()
    } catch (error) {
      message(error.message, true)
    }
  }
  zone.onclick = () => picker.click()
  picker.onchange = () => {
    add(picker.files)
    picker.value = ''
  }
  zone.ondragover = (event) => {
    event.preventDefault()
    zone.classList.add('over')
  }
  zone.ondragleave = () => zone.classList.remove('over')
  zone.ondrop = (event) => {
    event.preventDefault()
    zone.classList.remove('over')
    add(event.dataTransfer.files)
  }
  function fields() {
    return {
      point: note.point,
      pose: note.pose,
      fov: note.fov,
      area: area.value.trim(),
      category: $('#material-category').value,
      text: description.value.trim(),
    }
  }
  save.onclick = () => {
    if (!description.value.trim()) {
      message('请先写下需要修改的内容', true)
      description.focus()
      return
    }
    try {
      saveNote({ ...fields(), done: !!$('#done')?.checked })
    } catch (error) {
      message(error.message, true)
    }
  }
  form.onsubmit = async (event) => {
    event.preventDefault()
    if (!files.length) return
    const send = event.submitter?.id === 'send-materials'
    const data = {
      map: map.id,
      mapVersion: map.version,
      variant: variant(map),
      source,
      consent: consent.checked,
      note: fields(),
    }
    const lock = (value) => {
      form.querySelectorAll('fieldset, button[type="submit"]').forEach((el) => (el.disabled = value))
    }
    try {
      if (!data.note.text) throw Error('请描述希望修改的内容')
      const entry = submission(map, data, files, crypto.randomUUID?.() || 'pin-' + Date.now())
      lock(true)
      if (!send) {
        message('正在打包…')
        const zip = await submissionZip(entry, (_, i) => files[i]).blob()
        if (controller.signal.aborted) return
        download(map.id + '-' + entry.id + '.zip', zip)
        message('已生成 ZIP，尚未上传。请私下转交给维护者。')
        return
      }
      message('正在上传…')
      const id = await upload(target.url, data, files, status, controller.signal)
      if (controller.signal.aborted) return
      form.innerHTML = `<div class="receipt">${icon('check')}<strong>资料已送达</strong>
        <p>${esc(target.label)}<br>${esc(data.note.area)} · ${files.length} 个附件</p>
        <small>请保留收件编号</small><code>${esc(id)}</code></div>
        <div class="actions"><button type="button" class="blue">完成</button></div>`
      form.querySelector('button').onclick = () => dialog.close()
    } catch (error) {
      message(error.message, true)
    } finally {
      lock(false)
    }
  }
}
