import { $ } from './icons.js'

function action(label, run) {
  const btn = document.createElement('button')
  btn.type = 'button'
  btn.textContent = label
  btn.onclick = run
  $('#loading-actions').append(btn)
  return btn
}

function go(map) {
  // Changing just the hash would leave the unfinished scene running.
  const prefix = document.body.dataset.screen === 'royale' ? '#royale/' : '#'
  history.replaceState(null, '', prefix + map.id)
  location.reload()
}

export function loading(map, maps) {
  clearTimeout(window.campusGamesBootTimeout)
  const screen = $('#loader')
  const title = $('#loading-box h2')
  const status = $('#loading-box p')
  const actions = $('#loading-actions')
  const spinner = $('#loading-box span')
  const image = map.picture('preview')
  screen.style.backgroundImage = image ? 'url("' + image + '")' : ''
  screen.hidden = spinner.hidden = false
  title.textContent = '正在加载' + map.name
  actions.replaceChildren()
  function options() {
    for (const other of maps) if (other.id !== map.id) action('打开' + other.name, () => go(other))
  }
  options()
  const timeout = setTimeout(() => {
    if (!screen.hidden) action('重新加载', () => go(map))
  }, 25000)
  return {
    async progress(message) {
      status.textContent = message
      // Allow a paint and queued pointer events between expensive CPU/GPU stages.
      await new Promise((resolve) => setTimeout(resolve, 32))
    },
    finish() {
      clearTimeout(timeout)
      screen.hidden = true
      screen.style.backgroundImage = ''
    },
    fail(error) {
      clearTimeout(timeout)
      screen.hidden = false
      spinner.hidden = true
      title.textContent = '暂时无法打开' + map.name
      status.textContent = error.message || '请检查本地服务后重试'
      actions.replaceChildren()
      action('重新加载', () => go(map)).id = 'retry'
      if (map.picture('overview')) action('看校园平面图', () => preview(map, maps))
      if (error.name !== 'NotSupportedError') options()
      action('返回首页', () => {
        history.replaceState(null, '', '#')
        location.reload()
      })
    },
  }
}

// The overview uses exported campus images and needs no WebGL context.
function preview(map, maps) {
  const screen = $('#loader')
  screen.classList.add('overview')
  screen.style.backgroundImage = ''
  const img = document.createElement('img')
  img.src = map.picture('overview')
  img.alt = map.name + '校园平面图'
  screen.querySelector('img')?.remove()
  screen.prepend(img)
  $('#school span').textContent = map.name
  $('#loading-box h2').textContent = map.name + ' · 平面图'
  $('#loading-box p').textContent = map.credit || '三维模型俯视图'
  $('#loading-actions').replaceChildren()
  action('重试三维浏览', () => go(map))
  for (const other of maps)
    if (other.id !== map.id && other.picture('overview')) action(other.name, () => preview(other, maps))
}
