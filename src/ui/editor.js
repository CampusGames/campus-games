import validate from 'virtual:map-validator'
import { checkMap } from '../core/manifest.js'
import { variant } from '../core/review.js'
import { focus } from '../core/camera.js'
import { icon, $, esc } from './icons.js'
import { downloadJSON } from './review.js'

const key = (map) => 'ucs.draft.v1.' + map.id + '.' + variant(map)
function checked(map, data) {
  if (!validate(data)) {
    const err = validate.errors[0]
    throw Error('格式不正确 ' + err.instancePath + ' ' + err.message)
  }
  if (data.id !== map.id || ['x', 'z', 'size'].some((k) => data.bounds[k] !== map.bounds[k]))
    throw Error('请导入同一校园、同一版本的地图配置')
  return checkMap(data)
}
export function draft(map) {
  try {
    const saved = localStorage.getItem(key(map))
    return saved ? checked(map, JSON.parse(saved)) : null
  } catch {
    return null
  }
}
function manifest(map) {
  const { load, local, picture, ...config } = map
  return structuredClone(config)
}
const round = (x) => +x.toFixed(4)
function orbit(p) {
  const q = focus(p)
  return { target: [q.x, q.y, q.z].map(round), orbit: [-p.yaw, -p.pitch, p.radius].map(round) }
}
export function editor(app, source, refresh) {
  const { map, control, options } = app.view
  const p = control.pose
  const saved = draft(source)
  const data = manifest(map)
  function apply(change, msg, reset = false) {
    try {
      if (change) localStorage.setItem(key(map), JSON.stringify(checked(source, change)))
      else localStorage.removeItem(key(map))
    } catch (e) {
      app.toast(e.message)
      return
    }
    $('#dialog').close()
    refresh(reset ? null : { ...p })
    app.toast(msg)
  }
  function editPlace(item) {
    const isNew = !item
    const isOrbit = p.mode === 'orbit'
    const isWalk = p.mode === 'walk'
    const disabled = !isWalk && !isOrbit
    const label = isWalk ? '以当前站位和朝向更新步行点' : '以当前构图更新环绕视角与地标位置'
    app.dialog(
      item ? '校正地标' : '新增地标',
      '<label>地标名称</label><input type="text" maxlength="64" id="place-name" value="' +
        esc(item?.name || '') +
        '">' +
        (isNew
          ? '<p>以环绕中心作为地标位置。步行点自动取附近可通行的位置，之后可在步行模式下单独校正。</p>'
          : disabled
            ? '<p>飞行时仅修改名称。切换到环绕或步行模式可同步调整视角。</p>'
            : '<label class="line">' + label + '<input type="checkbox" id="adjust"></label>') +
        '<div class="actions">' +
        (!isNew && data.places.length > 1 ? '<button id="remove">删除地标</button>' : '') +
        '<button class="blue" id="commit">保存地标</button></div>',
    )
    if ($('#remove'))
      $('#remove').onclick = () => {
        if (confirm('从本地配置中删除此地标？')) {
          data.places.splice(data.places.indexOf(item), 1)
          apply(data, '已移除地标')
        }
      }
    $('#commit').onclick = () => {
      const name = $('#place-name').value.trim()
      if (!name) {
        $('#place-name').focus()
        return
      }
      if (isNew) {
        const q = focus(p)
        const point = control.nearest(q.x, q.z)
        if (!point) {
          app.toast('该位置附近没有可步行地面')
          return
        }
        const yaw =
          Math.hypot(q.x - point.x, point.z - q.z) < 0.01
            ? p.yaw
            : Math.atan2(q.x - point.x, point.z - q.z)
        data.places.push({
          id: 'spot-' + Date.now(),
          name,
          ...orbit(p),
          walk: [point.x, point.z, yaw].map(round),
        })
      } else {
        item.name = name
        if ($('#adjust')?.checked) {
          if (isWalk) item.walk = [p.x, p.z, p.yaw, control.floor].map(round)
          else Object.assign(item, orbit(p))
        }
      }
      apply(data, '地标已保存在本机')
    }
  }
  function editObject(item) {
    const q = p.mode === 'orbit' ? focus(p) : p
    const x = q.x + (p.mode === 'walk' ? Math.sin(p.yaw) * 2.8 : 0),
      z = q.z - (p.mode === 'walk' ? Math.cos(p.yaw) * 2.8 : 0)
    const base = item?.base || [x, p.mode === 'walk' ? control.floor : app.view.terrain.height(x, z), z]
    const values = [...base, ...(item?.dimensions || [3, 2, 1]), ((item?.angle || 0) * 180) / Math.PI]
    const kinds = [
      ['box', '实体体块'],
      ['barrier', '隐形碰撞体'],
      ['door', '可开关门'],
    ]
    app.dialog(
      item ? '调整物体' : '添加物体',
      '<p>以底面中心定位，坐标和尺寸单位为米。门可在步行模式下靠近操作。</p>' +
        '<div class="actions"><input type="text" id="obj-name" maxlength="64" aria-label="名称" value="' +
        esc(item?.name || '新物体') +
        '"><select id="kind" aria-label="类型">' +
        kinds
          .map(
            ([id, name]) =>
              '<option value="' +
              id +
              '" ' +
              (id === item?.type ? 'selected' : '') +
              '>' +
              name +
              '</option>',
          )
          .join('') +
        '</select><input type="color" aria-label="颜色" id="color" value="' +
        (item?.color || '#c7c3b8') +
        '"></div><div class="fields">' +
        ['X', 'Y', 'Z', '宽', '高', '深', '旋转角度 °']
          .map(
            (label, i) =>
              '<label>' +
              label +
              '<input type="number" step="any" value="' +
              round(values[i]) +
              '"></label>',
          )
          .join('') +
        '</div><div class="actions">' +
        (item ? '<button id="remove">移除物体</button>' : '') +
        '<button class="blue" id="commit">保存并预览</button></div>',
    )
    if (item)
      $('#remove').onclick = () => {
        data.objects.splice(data.objects.indexOf(item), 1)
        apply(data, '已移除物体')
      }
    $('#commit').onclick = () => {
      const v = [...document.querySelectorAll('.fields input')].map((x) => x.valueAsNumber)
      const obj = {
        id: item?.id || 'obj-' + Date.now(),
        type: $('#kind').value,
        name: $('#obj-name').value.trim(),
        base: v.slice(0, 3),
        dimensions: v.slice(3, 6),
        angle: (v[6] * Math.PI) / 180,
        color: $('#color').value,
      }
      if (item) Object.assign(item, obj)
      else data.objects.push(obj)
      apply(data, '场景物体已更新')
    }
  }
  const select = (id, items) =>
    '<div class="actions"><select id="' +
    id +
    '" aria-label="选择' +
    (id === 'landmark' ? '地标' : '物体') +
    '">' +
    items
      .map(
        (o, i) =>
          '<option value="' +
          i +
          '" ' +
          (app.active?.id === o.id ? 'selected' : '') +
          '>' +
          esc(o.name) +
          '</option>',
      )
      .join('') +
    '</select><button id="' +
    id +
    'Edit">编辑</button></div>'
  const panel = app.panel(
    'editor',
    '地图微调',
    '<p>修改保留在本机。可导出完整 map.json 用于复查和提交。</p><hr><strong>场景设置</strong>' +
      '<div class="actions"><button id="setview" ' +
      (p.mode !== 'orbit' ? 'disabled' : '') +
      '>设为初始视角</button><button id="styleSave">保存光照色彩</button></div>' +
      '<hr><strong>地标</strong>' +
      select('landmark', data.places) +
      '<div class="actions"><button id="newPlace" ' +
      (p.mode !== 'orbit' ? 'disabled' : '') +
      '>' +
      icon('pin') +
      '新增当前视点</button></div>' +
      (p.mode !== 'orbit' ? '<p>环绕模式下可以设置初始视角和新增地标。</p>' : '') +
      '<hr><strong>附加物体</strong>' +
      (data.objects.length ? select('object', data.objects) : '') +
      '<div class="actions"><button id="newBox">' +
      icon('box') +
      '添加物体</button></div>' +
      '<hr><div class="actions"><button id="loadmap">导入配置</button><button id="savemap" class="blue">导出配置</button></div><input type="file" accept=".json" hidden id="infile">' +
      (saved ? '<button class="minor" id="clear">恢复原始地图配置</button>' : ''),
  )
  $('#setview').onclick = () => {
    data.home = orbit(p)
    apply(data, '初始视角已更新')
  }
  $('#styleSave').onclick = () => {
    const { light, fog, saturation } = options
    data.display = { light, fog, saturation }
    apply(data, '已保存当前显示参数')
  }
  $('#landmarkEdit').onclick = () => editPlace(data.places[$('#landmark').value])
  $('#newPlace').onclick = () => editPlace()
  $('#newBox').onclick = () => editObject()
  if ($('#objectEdit')) $('#objectEdit').onclick = () => editObject(data.objects[$('#object').value])
  $('#savemap').onclick = () => downloadJSON('map.json', data)
  $('#loadmap').onclick = () => $('#infile').click()
  $('#infile').onchange = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    try {
      if (file.size > 3e6) throw Error('文件超过 3 MB')
      const config = checked(source, JSON.parse(await file.text()))
      if (!saved || confirm('将替换当前校园的本地修改，继续吗？')) apply(config, '配置已导入', true)
    } catch (e) {
      app.toast(e.message)
    }
  }
  if (saved)
    panel.querySelector('#clear').onclick = () => {
      if (confirm('放弃此校园全部本地微调？标注会保留。')) apply(null, '已恢复原始配置', true)
    }
}
