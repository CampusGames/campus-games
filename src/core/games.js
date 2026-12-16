// Shared by the browser and the package checks. "explore" belongs to the platform.
export const validId = (id) => typeof id === 'string' && /^[a-z][a-z0-9-]{0,47}$/.test(id)
const text = (value) => typeof value === 'string' && value.trim().length > 0
export function checkGame(game, directory) {
  if (!validId(game?.id) || game.id !== directory || ['explore', 'lobby'].includes(game.id))
    throw Error('模式目录和标识不匹配或标识被保留 · ' + directory)
  const fail = (field) => {
    throw Error('模式 ' + directory + ' 配置错误 · ' + field)
  }
  if (game.apiVersion !== 1) fail('apiVersion')
  if (!Number.isSafeInteger(game.order) || game.order < 0) fail('order')
  for (const key of ['name', 'english', 'start', 'intro', 'detail', 'loading'])
    if (!text(game[key])) fail(key)
  if (!['target', 'game', 'compass', 'trophy', 'map', 'pin', 'locate'].includes(game.icon)) fail('icon')
  if (
    !Array.isArray(game.keys) ||
    !game.keys.every((pair) => Array.isArray(pair) && pair.length === 2 && pair.every(text))
  )
    fail('keys')
  const req = game.requires
  if (req !== undefined) {
    if (
      !req ||
      typeof req !== 'object' ||
      Array.isArray(req) ||
      Object.keys(req).some((k) => !['minPlaces', 'maps'].includes(k))
    )
      fail('requires')
    if (req.minPlaces !== undefined && (!Number.isSafeInteger(req.minPlaces) || req.minPlaces < 0))
      fail('minPlaces')
    if (
      req.maps !== undefined &&
      (!Array.isArray(req.maps) || !req.maps.length || !req.maps.every(validId))
    )
      fail('maps')
  }
  return game
}

export function incompatible(game, map) {
  const req = game.requires
  if (req?.maps && !req.maps.includes(map.id)) return '该玩法暂不支持这所校园，请选择其他校园'
  if (map.places.length < (req?.minPlaces ?? 0))
    return '该玩法至少需要 ' + req.minPlaces + ' 个地标，请选择其他校园'
  return ''
}

export function gameHash(mode, map) {
  if (mode === 'explore') return '#' + map
  if (mode === 'royale') return '#royale/' + map
  return '#play/' + mode + '/' + map
}

export function readRoute(hash) {
  const [first, second, third] = hash.slice(1).split('/')
  if (first === 'play' && third) return { mode: second, map: third }
  if (first === 'royale' && second) return { mode: 'royale', map: second }
  return { mode: 'explore', map: first, place: second }
}
