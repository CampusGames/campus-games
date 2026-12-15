import { battle } from './rules.js'
import { controls } from './input.js'
import { visuals } from './visuals.js'
import { sounds } from './sound.js'
import { icon, esc } from '../../ui/icons.js'
import './match.css'

function hud(map, label) {
  const el = document.createElement('section')
  el.id = 'match'
  el.setAttribute('aria-label', '光圈对决')
  el.innerHTML = `
    <div class="play-surface"></div>
    <div class="arena-stats glass">剩余 <b id="alive">12</b> <i></i> 淘汰 <b id="score">0</b></div>
    <div class="phase glass"></div>
    <div class="arena-tools"><button class="glass" id="game-sound" aria-label="音效">${icon('sound')}</button><button class="glass" id="game-pause" aria-label="暂停游戏">${icon('pause')}</button></div>
    <div class="radar glass"><canvas width="320" height="320"></canvas><span>${esc(map.name)}</span></div>
    <div class="aim"><i></i></div>
    <div class="game-news" role="status"></div>
    <div class="zone-warning" hidden>已离开光圈 · 护盾持续下降</div>
    <div class="vitals glass">${icon('shield')}<b id="health">100</b><div><small>护盾</small><div class="life"><i></i></div></div></div>
    <div class="power glass"><span>能量脉冲</span><strong>16</strong><small>/ 16</small></div>
    <div class="game-pad"><i></i></div>
    <button class="jump-button">跳跃</button><button class="fire-button">${icon('target')}脉冲</button>
    <div class="game-credit">${esc(label || '')}</div>
    <div id="game-menu"></div>`
  document.body.append(el)
  return el
}

function radar(canvas, map, state) {
  const g = canvas.getContext('2d'),
    image = new Image()
  if (map.picture('overview')) image.src = map.picture('overview')
  const { size, x, z } = map.bounds,
    k = 320 / 172
  const origin = { x: state.player.x, z: state.player.z }
  function point(a) {
    return [160 + (a.x - origin.x) * k, 160 + (a.z - origin.z) * k]
  }
  function circle(a, r) {
    g.beginPath()
    g.arc(...point(a), r, 0, Math.PI * 2)
  }
  return () => {
    g.fillStyle = '#263252'
    g.fillRect(0, 0, 320, 320)
    if (image.naturalWidth) {
      g.globalAlpha = 0.68
      g.drawImage(image, ...point({ x: x - size / 2, z: z - size / 2 }), k * size, k * size)
      g.globalAlpha = 1
    }
    circle(state.ring, state.ring.r * k)
    g.lineWidth = 4
    g.strokeStyle = '#55f6ff'
    g.stroke()
    g.rect(0, 0, 320, 320)
    g.fillStyle = '#4657c388'
    g.fill('evenodd')
    g.fillStyle = '#69ffff'
    circle(state.ring, 4)
    g.fill()
    for (const b of state.units.slice(1))
      if (b.shield) {
        circle(b, 6)
        g.fillStyle = '#ff5f35'
        g.fill()
        g.lineWidth = 1.6
        g.strokeStyle = '#fff'
        g.stroke()
      }
    g.save()
    const [u, v] = point(state.player)
    g.translate(Math.max(9, Math.min(311, u)), Math.max(9, Math.min(311, v)))
    g.rotate(state.player.yaw)
    g.beginPath()
    g.moveTo(0, -18)
    g.lineTo(12, 13)
    g.lineTo(0, 8)
    g.lineTo(-12, 13)
    g.closePath()
    g.fillStyle = '#ffe148'
    g.fill()
    g.strokeStyle = '#162039'
    g.lineWidth = 3
    g.stroke()
    g.restore()
  }
}

export function startMatch(view, home, restart) {
  const { control, map, camera, terrain } = view
  if (!control.jump(map.places[0], 'walk')) throw Error('未找到可用的起始位置')
  camera.fov = 71
  camera.updateProjectionMatrix()
  const game = battle(control)
  const s = game.state,
    p = s.player
  const art = visuals(terrain.scene, s)
  const root = hud(map, terrain.attribution?.label)
  const el = (selector) => root.querySelector(selector)
  const screen = el('#game-menu')
  const audio = sounds()
  const listeners = new AbortController()
  const mini = radar(el('canvas'), map, s)
  const touch = matchMedia('(pointer: coarse)').matches
  let phase = 'ready',
    redraw = true
  const input = controls(root, control, { pause, playing: () => phase === 'playing' }, listeners.signal)
  function stop() {
    input.clear()
    if (document.pointerLockElement) document.exitPointerLock()
  }
  function play() {
    phase = 'playing'
    screen.hidden = true
    audio.unlock()
    if (!touch) input.lock()
  }
  function menu(title, subtitle, primary, action) {
    screen.hidden = false
    screen.className = phase
    screen.innerHTML = `<div class="match-card">
      <div class="match-kicker">光圈对决　/　${esc(map.name)}</div>
      <h2>${title}</h2><p>${subtitle}</p>
      <button class="play-now" id="resume">${primary} ${icon('start')}</button>
      <div class="match-links">${phase === 'paused' ? '<button id="restart">重新开始</button>' : ''}<button id="leave-game">${icon('home')}返回首页</button></div>
    </div>`
    el('#resume').onclick = action
    el('#leave-game').onclick = home
    if (el('#restart')) el('#restart').onclick = restart
  }
  function pause() {
    if (phase === 'paused') {
      play()
      return
    }
    if (phase !== 'playing') return
    phase = 'paused'
    stop()
    menu(
      '已暂停',
      touch ? '移动摇杆，拖动画面环顾，按住脉冲发射。' : 'WASD 移动 · 空格跳跃 · 左键或 J 发射 · R 充能',
      '继续对决',
      play,
    )
  }
  el('#game-pause').onclick = pause
  el('#game-sound').onclick = () => {
    el('#game-sound').innerHTML = icon(audio.toggle() ? 'mute' : 'sound')
  }
  window.addEventListener(
    'keydown',
    (e) => {
      if (e.code === 'KeyM' && !e.repeat && !e.metaKey && !e.ctrlKey) el('#game-sound').click()
    },
    { signal: listeners.signal },
  )
  window.addEventListener(
    'resize',
    () => {
      redraw = true
    },
    { signal: listeners.signal },
  )
  menu(
    '成为最后的幸存者',
    '留在光圈内。蓝色补给恢复护盾，黄色补给加速脉冲。<br>' +
      (touch
        ? '左侧移动，右侧拖动环顾，按住脉冲发射。'
        : 'WASD 移动 · 空格跳跃 · 左键或 J 脉冲 · R 充能 · Esc 暂停'),
    '进入光圈',
    play,
  )
  const seconds = (n) => String(n).padStart(2, '0')
  function update() {
    mini()
    el('#alive').textContent = s.alive
    el('#score').textContent = p.score
    el('#health').textContent = Math.ceil(p.shield)
    el('.life i').style.width = p.shield + '%'
    el('.phase').textContent =
      '第 ' +
      s.ring.stage +
      ' 圈　' +
      (s.ring.shrinking ? '收缩中' : '即将收缩') +
      '　' +
      seconds(s.ring.seconds) +
      's'
    el('.zone-warning').hidden = !s.outside
    root.classList.toggle('danger', s.outside || s.hurt > 0)
    root.classList.toggle('contact', s.hit > 0)
    el('.power strong').textContent = p.power
    el('.power span').textContent = p.charging
      ? '充能中'
      : p.boost
        ? '超频 ' + Math.ceil(p.boost) + 's'
        : '能量脉冲'
    el('.game-news').textContent = s.noticeTime ? s.notice : ''
    el('.aim').style.transform = 'translate(-50%, -50%) scale(' + (1 + s.shot * 2.3) + ')'
  }
  function frame(elapsed, now) {
    if (phase !== 'playing' && !redraw) return
    redraw = false
    if (phase === 'playing') {
      let remaining = Math.min(elapsed, 0.25)
      while (remaining > 0) {
        const dt = Math.min(remaining, 1 / 30)
        game.tick(dt, input.update(dt))
        remaining -= dt
      }
      for (const id of game.events) audio.play(id)
      game.events.length = 0
      if (s.result) {
        phase = 'finished'
        stop()
        const { rank, score, time } = s.result
        menu(
          rank === 1 ? '光圈冠军' : '本局第 ' + rank + ' 名',
          '淘汰 ' +
            score +
            ' 名对手　·　存活 ' +
            Math.floor(time / 60) +
            ' 分 ' +
            seconds(time % 60) +
            ' 秒',
          '再来一局',
          restart,
        )
      }
    }
    art.draw(now)
    view.draw(now)
    update()
  }
  return {
    frame,
    dispose() {
      listeners.abort()
      stop()
      audio.dispose()
      art.dispose()
      root.remove()
    },
  }
}
