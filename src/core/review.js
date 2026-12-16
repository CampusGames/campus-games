import { clampFov, modes } from './camera.js'
export const categories = ['建筑结构', '材质贴图', '地形道路', '植被环境', '碰撞通行', '其他']
export const variant = (map) => (map.local ? 'local' : 'standard')
export const exportReview = (map, notes) => ({ version: 1, map: map.id, variant: variant(map), notes })
// Only the location and camera travel in a review link, never the suggestion or receipt.
export function reviewHash({ map, mapVersion, variant, note: { point, pose, fov } }) {
  return '#' + map + '/@' + encodeURIComponent(JSON.stringify({ mapVersion, variant, point, pose, fov }))
}

export function readReviewView(map, place) {
  const data = JSON.parse(decodeURIComponent(place.slice(1)))
  if (data.mapVersion !== map.version || data.variant !== variant(map))
    throw Error('请在对应的地图版本中查看')
  const view = cameraView(data)
  const { x, z, size } = map.bounds
  if (Math.max(Math.abs(view.point[0] - x), Math.abs(view.point[2] - z)) > size / 2)
    throw Error('选点超出地图范围')
  return view
}

function cameraView({ point, pose, fov }) {
  const valid = (n) => Number.isFinite(n) && Math.abs(n) < 20000
  if (
    !Array.isArray(point) ||
    point.length !== 3 ||
    !point.every(valid) ||
    !modes.includes(pose?.mode) ||
    !['x', 'y', 'z', 'yaw', 'pitch', 'radius'].every((k) => valid(pose[k])) ||
    pose.radius <= 0 ||
    Math.abs(pose.pitch) > 1.58
  )
    throw Error('选点或相机参数无效')
  const { x, y, z, yaw, pitch, radius, mode } = pose
  return {
    point,
    pose: { x, y, z, yaw, pitch, radius, mode },
    fov: valid(fov) && clampFov(fov) === fov ? fov : 52,
  }
}

export function importReview(map, data) {
  if (data?.version !== 1 || data.map !== map.id || data.variant !== variant(map))
    throw Error('记录与当前校园或场景版本不匹配')
  if (!Array.isArray(data.notes) || data.notes.length > 1000) throw Error('标注列表无效或超过 1000 条')
  const ids = new Set()
  return data.notes.map((item) => {
    const { id, category, text, done, area } = item || {}
    if (
      typeof id !== 'string' ||
      !/^[-\w]{1,64}$/.test(id) ||
      ids.has(id) ||
      !categories.includes(category) ||
      (area !== undefined && (typeof area !== 'string' || area.length > 80)) ||
      typeof text !== 'string' ||
      !text.trim() ||
      text.length > 800
    )
      throw Error('存在无效的标注字段')
    ids.add(id)
    return {
      id,
      ...cameraView(item),
      category,
      ...(area?.trim() && { area: area.trim() }),
      text,
      done: !!done,
    }
  })
}
