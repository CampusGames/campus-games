import { reviewKey, exportReview, importReview } from '../core/review.js'
import { materials } from './materials.js'
import { eye } from '../core/camera.js'
import { $, icon, esc } from './icons.js'

export function download(name, data) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(data)
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 30000)
}
export const downloadJSON = (name, object) =>
  download(name, new Blob([JSON.stringify(object, null, 2)], { type: 'application/json' }))

export function review(app) {
  const { map, camera, control } = app.view
  let notes = []
  try {
    const raw = localStorage.getItem(reviewKey(map))
    if (raw) notes = importReview(map, JSON.parse(raw))
  } catch {
    app.toast('无法读取本地标注，可以从 JSON 导入')
  }
  function refresh() {
    app.buildLabels()
    app.invalidate()
  }
  function save(next) {
    const payload = exportReview(map, next)
    notes = importReview(map, payload)
    try {
      localStorage.setItem(reviewKey(map), JSON.stringify(payload))
    } catch {
      app.toast('浏览器不允许保存，请在切换地图前导出记录')
    }
    refresh()
  }
  function locate(item) {
    app.closePopup()
    control.restorePose(item.pose)
    camera.fov = item.fov
    camera.updateProjectionMatrix()
    app.setModeUI()
    app.invalidate()
    app.toast(item.category + ' · ' + item.text.slice(0, 45))
  }
  function edit(point, item) {
    const { pose } = control
    const note = {
      ...item,
      point,
      pose: item?.pose || { ...pose, y: pose.mode === 'walk' ? control.floor + eye : pose.y },
      fov: item?.fov || camera.fov,
    }
    materials(app, note, download, (fields) => {
      const saved = {
        ...fields,
        id: item?.id || crypto.randomUUID?.() || 'note-' + Date.now(),
      }
      save(item?.id ? notes.map((n) => (n === item ? saved : n)) : [...notes, saved])
      $('#dialog').close()
      show()
    })
  }
  function show() {
    const panel = app.panel(
      'notes',
      '本机工具',
      `<button id="editor" class="line">${icon('settings')}地图微调${icon('right')}</button>
      <hr><strong>标注记录 · ${notes.length}</strong>
      <p>${esc(map.name)} · 仅保存在本机浏览器</p>
      <div class="actions">
        <button id="import">${icon('upload')}导入标注</button>
        <button id="export" ${!notes.length ? 'disabled' : ''}>${icon('download')}导出 JSON</button>
        <input type="file" id="file" accept=".json" hidden>
      </div><div class="scroll" id="records"></div>`,
    )
    $('#editor').onclick = app.openEditor
    const records = panel.querySelector('#records')
    if (!notes.length)
      records.innerHTML = '<p class="empty">还没有标注<br>点击「修改」选点后可仅保存标注</p>'
    notes.forEach((item, i) => {
      const el = document.createElement('div')
      el.className = 'record'
      el.innerHTML =
        '<div class="line"><small>' +
        (item.done ? '已修正 · ' : '') +
        item.category +
        '</small><button data-go>' +
        icon('locate') +
        '回到视点</button></div><p>' +
        (item.area ? '<b>' + esc(item.area) + '</b><br>' : '') +
        esc(item.text) +
        '</p>' +
        '<div class="line"><span>#' +
        (i + 1) +
        '　' +
        item.point.map((n) => n.toFixed(1)).join(', ') +
        '</span><span><button data-edit aria-label="编辑">' +
        icon('edit') +
        '</button><button data-delete aria-label="删除">' +
        icon('delete') +
        '</button></span></div>'
      el.querySelector('[data-go]').onclick = () => locate(item)
      el.querySelector('[data-edit]').onclick = () => edit(item.point, item)
      el.querySelector('[data-delete]').onclick = () => {
        if (confirm('确定删除这条本地标注？')) {
          save(notes.filter((n) => n !== item))
          show()
        }
      }
      records.append(el)
    })
    $('#export').onclick = () => downloadJSON(map.id + '-review.json', exportReview(map, notes))
    $('#import').onclick = () => $('#file').click()
    $('#file').onchange = async (e) => {
      const file = e.target.files[0]
      if (!file) return
      try {
        if (file.size > 5e6) throw Error('文件超过 5 MB')
        const incoming = importReview(map, JSON.parse(await file.text()))
        const merged = new Map(notes.map((item) => [item.id, item]))
        for (const item of incoming) if (!merged.has(item.id)) merged.set(item.id, item)
        const added = merged.size - notes.length
        save([...merged.values()])
        show()
        app.toast('导入 ' + added + ' 条，保留本地同编号记录')
      } catch (err) {
        app.toast(err.message)
      }
    }
  }
  return {
    get notes() {
      return notes
    },
    edit,
    refresh,
    show,
    locate,
  }
}
