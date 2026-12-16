import { modes } from './camera.js'
export const categories = ['建筑结构', '材质贴图', '地形道路', '植被环境', '碰撞通行', '其他']
export const variant = (map) => (map.local ? 'local' : 'standard')
export const reviewKey = (map) => 'ucs.review.v1.' + map.id + '.' + variant(map)
export const exportReview = (map, notes) => ({ version: 1, map: map.id, variant: variant(map), notes })
export function importReview(map, data) {
  if (data?.version !== 1 || data.map !== map.id || data.variant !== variant(map))
    throw Error('记录与当前校园或场景版本不匹配')
  if (!Array.isArray(data.notes) || data.notes.length > 1000) throw Error('标注列表无效或超过 1000 条')
  const valid = (n) => Number.isFinite(n) && Math.abs(n) < 20000
  const ids = new Set()
  return data.notes.map((item) => {
    const { id, point, pose, category, text, done, area } = item || {}
    if (
      typeof id !== 'string' ||
      !/^[-\w]{1,64}$/.test(id) ||
      ids.has(id) ||
      !Array.isArray(point) ||
      point.length !== 3 ||
      !point.every(valid) ||
      !modes.includes(pose?.mode) ||
      !['x', 'y', 'z', 'yaw', 'pitch', 'radius'].every((k) => valid(pose[k])) ||
      pose.radius <= 0 ||
      Math.abs(pose.pitch) > 1.58 ||
      !categories.includes(category) ||
      (area !== undefined && (typeof area !== 'string' || area.length > 80)) ||
      typeof text !== 'string' ||
      !text.trim() ||
      text.length > 800
    )
      throw Error('存在无效的标注字段')
    ids.add(id)
    const { x, y, z, yaw, pitch, radius, mode } = pose
    return {
      id,
      point,
      category,
      ...(area?.trim() && { area: area.trim() }),
      text,
      done: !!done,
      pose: { x, y, z, yaw, pitch, radius, mode },
      fov: valid(item.fov) && item.fov >= 24 && item.fov <= 90 ? item.fov : 52,
    }
  })
}
