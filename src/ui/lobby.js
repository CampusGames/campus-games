import { $, icon, esc } from './icons.js'
import './lobby.css'
import { community } from './community.js'

import { games } from '../games.js'
import { incompatible } from '../core/games.js'

export function lobby(maps, launch, dialog, toggleFullscreen) {
  const root = $('#lobby')
  const choices = new Map(games.map((m) => [m.id, m]))
  let school = maps[0],
    mode = 'explore'
  root.innerHTML = `<div class="hall-bar">
    <div class="hall-logo">${$('#brand img').outerHTML}<span>校园游戏<small>CAMPUS GAMES</small></span></div>
    <div class="hall-tabs" aria-label="选择模式">${games
      .map((m) => `<button data-game="${m.id}">${icon(m.icon)}${esc(m.name)}</button>`)
      .join('')}</div>
    <div class="hall-tools"><button id="hall-guide" title="操作指南" aria-label="操作指南">${icon('help')}<span>操作指南</span></button><button id="hall-full" title="切换全屏" aria-label="切换全屏">${icon('full')}</button></div>
  </div>
  <div class="hall-content">
    <div class="hall-kicker"><i></i><span></span></div>
    <h1></h1>
    <p id="hall-info"></p>
    <div class="hall-label">选择校园</div>
    <div id="campuses">${maps
      .map(
        (m) => `<button data-school="${esc(m.id)}">
      ${m.picture('preview') ? '<img alt="" src="' + esc(m.picture('preview')) + '">' : ''}
      <b>${esc(m.name)}</b>${icon('check')}</button>`,
      )
      .join('')}</div>
    <button id="launch"><span></span>${icon('start')}</button>
  </div>
  <div class="hall-foot"><span>单机模式</span><button id="community" hidden>社区作品</button><span>CAMPUS GAMES</span></div>`
  community($('#community'), dialog)
  const render = () => {
    const current = choices.get(mode)
    const reason = incompatible(current, school)
    $('#lobby h1').textContent = current.name
    $('.hall-kicker span').textContent = current.english
    $('#hall-info').textContent = reason || current.detail
    $('#launch').disabled = Boolean(reason)
    $('#launch span').textContent = current.start
    for (const b of root.querySelectorAll('[data-game]'))
      b.setAttribute('aria-pressed', b.dataset.game === mode)
    for (const b of root.querySelectorAll('[data-school]'))
      b.setAttribute('aria-pressed', b.dataset.school === school.id)
  }
  for (const b of root.querySelectorAll('[data-game]'))
    b.onclick = () => {
      mode = b.dataset.game
      render()
    }
  for (const b of root.querySelectorAll('[data-school]'))
    b.onclick = () => {
      school = maps.find((m) => m.id === b.dataset.school)
      render()
    }
  $('#launch').onclick = () => launch(school, mode)
  $('#hall-guide').onclick = () => {
    const m = choices.get(mode)
    dialog(
      m.name + ' · 操作指南',
      '<p>' +
        esc(m.intro) +
        '</p>' +
        m.keys
          .map(([key, name]) => '<div class="line">' + esc(key) + '<kbd>' + esc(name) + '</kbd></div>')
          .join(''),
    )
  }
  $('#hall-full').hidden = !document.fullscreenEnabled
  $('#hall-full').onclick = toggleFullscreen
  return (current, selected) => {
    if (current) school = maps.find((m) => m.id === current.id) || school
    if (choices.has(selected)) mode = selected
    render()
    root
      .querySelector('[data-game][aria-pressed="true"]')
      .scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }
}
