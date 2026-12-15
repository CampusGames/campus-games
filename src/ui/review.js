import { categories, reviewKey, exportReview, importReview } from '../core/review.js'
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
  const count = $('#notes b')
  function refresh() {
    count.hidden = !notes.length
    count.textContent = notes.length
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
    app.dialog(
      item ? '编辑标注' : '添加标注',
      '<p>目标坐标　' +
        point.map((v) => v.toFixed(2)).join('，') +
        ' 米</p>' +
        '<select aria-label="问题类型" id="category">' +
        categories
          .map(
            (type) =>
              '<option ' + (type === item?.category ? 'selected' : '') + '>' + type + '</option>',
          )
          .join('') +
        '</select>' +
        '<textarea id="comment" maxlength="800" placeholder="描述此处的偏差、参考依据或建议改法…" aria-label="标注内容">' +
        esc(item?.text || '') +
        '</textarea>' +
        '<label class="line">已修正<input id="done" type="checkbox" ' +
        (item?.done ? 'checked' : '') +
        '></label>' +
        '<div class="actions"><button class="blue" id="save">' +
        icon('save') +
        '保存标注</button></div>',
    )
    $('#comment').focus()
    $('#save').onclick = () => {
      const text = $('#comment').value.trim()
      if (!text) {
        $('#comment').focus()
        return
      }
      const note = {
        id: item?.id || crypto.randomUUID?.() || 'note-' + Date.now(),
        pose: item?.pose || { ...pose, y: pose.mode === 'walk' ? control.floor + eye : pose.y },
        point,
        category: $('#category').value,
        text,
        done: $('#done').checked,
        fov: item?.fov || camera.fov,
      }
      save(item ? notes.map((n) => (n === item ? note : n)) : [...notes, note])
      $('#dialog').close()
      show()
    }
  }
  function show() {
    const panel = app.panel(
      'notes',
      '标注记录',
      '<p>' +
        esc(map.name) +
        ' · ' +
        notes.length +
        ' 条，保存在本机浏览器</p><div class="actions"><button id="import">' +
        icon('upload') +
        '导入</button><button id="export" ' +
        (!notes.length ? 'disabled' : '') +
        '>' +
        icon('download') +
        '导出 JSON</button><input type="file" id="file" accept=".json" hidden></div><div class="scroll" id="records"></div>',
    )
    const records = panel.querySelector('#records')
    if (!notes.length)
      records.innerHTML = '<p class="empty">还没有标注<br>选择「添加标注」后点击模型</p>'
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
