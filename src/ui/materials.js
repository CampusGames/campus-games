import { eye } from '../core/camera.js'
import { download } from './download.js'
import { categories, variant } from '../core/review.js'
import { checkFiles, extensions, submission, submissionZip } from '../core/submission.js'
import { $, icon, esc } from './icons.js'
import './materials.css'

function destination() {
  if (location.protocol === 'file:') return
  if (import.meta.env.DEV || import.meta.env.MODE === 'localweb') {
    if (['127.0.0.1', 'localhost', '[::1]'].includes(location.hostname))
      return { url: '/api/submissions', label: '管理员收件箱（本机测试）' }
    return
  }
  if (import.meta.env.MODE !== 'production' || !import.meta.env.VITE_SUBMISSIONS_URL) return
  if (!URL.canParse(import.meta.env.VITE_SUBMISSIONS_URL)) return
  const url = new URL(import.meta.env.VITE_SUBMISSIONS_URL)
  if (url.protocol === 'https:' && !url.username && !url.password)
    return { url: url.href, label: '管理员收件箱 · ' + url.host }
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

const materialTips = {
  建筑结构: '外观拍照片，路线录短视频，布局用平面图。',
  材质贴图: '建议在自然光下拍近照，再用全景标明位置。',
  地形道路: '坡道和台阶拍侧面，路口走向录短视频。',
  植被环境: '建议拍带周边地标的全景，注明拍摄季节。',
  碰撞通行: '建议录下游戏中从正常行走到卡住的过程。',
  其他: '细节拍照片，过程录短视频，位置可画示意图。',
}

export function materials(app, point, minimapPose) {
  const { map, control, camera } = app.view
  const target = destination()
  const source = minimapPose ? 'minimap' : 'scene'
  const pose = minimapPose || { ...control.pose }
  if (pose.mode === 'walk') pose.y = control.floor + eye
  const fov = minimapPose ? 52 : camera.fov
  const files = []
  const coords = point.map((v, i) => 'XYZ'[i] + ' ' + v.toFixed(1)).join('　')
  const where = minimapPose ? '小地图选点 · 地面高度' : '三维场景选点'
  app.dialog(
    '提交改进建议',
    `
    <form id="materials">
      <div class="pin-summary">
        <div class="pin-preview">${icon('pin')}</div>
        <div><strong>${esc(map.name)}</strong><small>${where}</small>
        <output>${coords} m</output></div>
      </div>
      <fieldset>
        <label>哪里需要改进？
          <textarea id="description" required maxlength="800" placeholder="例如，C2 楼三层电梯厅缺少通往走廊的门。"></textarea>
        </label>
        <div class="material-fields">
          <label>位置补充（选填）<input id="area" type="text" maxlength="80" placeholder="楼栋、楼层或区域" value="${esc(nearby(map, point))}"></label>
          <label>问题类型<select id="material-category">${categories.map((c) => '<option>' + c + '</option>').join('')}</select></label>
        </div>
        <details id="material-guide">
          <summary title="查看素材示例">${icon('info')}<span id="material-tip" aria-live="polite"></span>${icon('down')}</summary>
          <dl>
            <dt>照片</dt><dd>先拍一张全景说明位置，再拍近照展示门窗、颜色或材质。</dd>
            <dt>短视频</dt><dd>沿路线缓慢拍摄，在转角稍停。可在建议里注明关键画面是第几秒。</dd>
            <dt>图纸</dt><dd>在平面图或设计图上圈出改动处，标明楼层和已知尺寸，保存为图片或 PDF。</dd>
          </dl>
          <p>选能说明问题的素材即可。请先脱敏，勿上传受限图纸或非公开区域影像。</p>
        </details>
        <div>
          <input id="attachments" type="file" multiple hidden accept="${extensions.map((ext) => '.' + ext).join(',')}">
          <button type="button" id="choose-files" aria-describedby="material-tip">
            ${icon('upload')}<span>添加照片、视频或 PDF 图纸（选填）<small>点击或拖入 · 最多 10 个文件，合计 100 MB</small></span>
          </button>
          <div id="attachment-list"></div>
          <small id="file-total" hidden></small>
        </div>
        <label class="consent" hidden><input type="checkbox" id="consent" required disabled>
          <span>我有权提供这些资料，已去除人脸、车牌、定位信息和敏感内容，同意管理员仅用于参考改图。</span>
        </label>
      </fieldset>
      <p class="destination">${target ? '提交至' + esc(target.label) + '。建议经审核采纳后，地图会统一更新。' : '当前未连接收件服务。请导出建议包，私下交给管理员审核。'}<span hidden>原文件将保留元数据。</span></p>
      <p role="status" id="transfer" hidden></p>
      <div class="actions">
        ${target ? '<button type="submit" class="blue" id="send-materials">' + icon('send') + '提交建议</button>' : ''}
        <button type="submit" id="export-materials" ${target ? 'hidden' : 'class="blue"'}>${icon('download')}导出建议包（ZIP）</button>
      </div>
    </form>`,
  )
  showPin(map, point)
  const dialog = $('#dialog')
  const form = $('#materials')
  const picker = $('#attachments')
  const zone = $('#choose-files')
  const status = $('#transfer')
  const list = $('#attachment-list')
  const summary = $('#file-total')
  const consent = $('#consent')
  const area = $('#area')
  const description = $('#description')
  const category = $('#material-category')
  const tip = $('#material-tip')
  const showTip = () => {
    tip.textContent = materialTips[category.value] || materialTips.其他
  }
  category.onchange = showTip
  showTip()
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
    $('.consent').hidden = $('.destination span').hidden = !attached
    consent.disabled = !attached
    consent.checked = false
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
  form.onsubmit = async (event) => {
    event.preventDefault()
    const send = target && event.submitter?.id !== 'export-materials'
    const data = {
      map: map.id,
      mapVersion: map.version,
      variant: variant(map),
      source,
      consent: consent.checked,
      note: {
        point,
        pose,
        fov,
        area: area.value.trim(),
        category: category.value,
        text: description.value.trim(),
      },
    }
    const lock = (value) => {
      form.querySelectorAll('fieldset, button[type="submit"]').forEach((el) => (el.disabled = value))
    }
    if (!data.note.text) {
      message('请写下改进建议', true)
      description.focus()
      return
    }
    try {
      const entry = submission(map, data, files, crypto.randomUUID?.() || 'pin-' + Date.now())
      lock(true)
      if (!send) {
        message('正在打包…')
        const zip = await submissionZip(entry, (_, i) => files[i]).blob()
        if (controller.signal.aborted) return
        download(map.id + '-' + entry.id + '.zip', zip)
        message('已生成 ZIP，尚未提交。请私下转交给管理员。')
        return
      }
      message('正在提交…')
      const id = await upload(target.url, data, files, status, controller.signal)
      if (controller.signal.aborted) return
      form.innerHTML = `<div class="receipt">${icon('check')}<strong>建议已提交，等待管理员审核</strong>
        <p>${esc(target.label)}<br>${esc(entry.note.area)}${files.length ? ' · ' + files.length + ' 个附件' : ''}</p>
        <small>请保留收件编号</small><code>${esc(id)}</code></div>
        <div class="actions"><button type="button" class="blue">完成</button></div>`
      form.querySelector('button').onclick = () => dialog.close()
    } catch (error) {
      if (controller.signal.aborted) return
      if (send) form.querySelector('#export-materials').hidden = false
      message(error.message, true)
    } finally {
      lock(false)
    }
  }
}
