import { $, icon, esc } from './icons.js'
import './lobby.css'

const choices = {
  royale: {
    name: '光圈对决',
    english: 'BATTLE ROYALE',
    icon: 'target',
    start: '开始对决',
    detail: '第一人称　/　单人对战 11 名 AI',
    intro:
      '在不断缩小的光圈里，与 11 个机器人争夺最后一个席位。留在圈外会持续消耗护盾。靠近补给方块可自动恢复护盾。',
    keys: [
      ['环顾', '移动鼠标或拖动'],
      ['移动 / 加速 / 跳跃', 'WASD / Shift / 空格'],
      ['发射能量脉冲', '左键或 J'],
      ['充能 / 暂停', 'R / Esc'],
    ],
  },
  explore: {
    name: '校园漫游',
    english: 'CAMPUS EXPLORER',
    icon: 'compass',
    start: '进入校园',
    detail: '自由探索　/　地图微调与标注',
    intro: '切换视角浏览校园，用地标和小地图直接定位。通过图层、地图微调与标注记录检查校园模型。',
    keys: [
      ['环绕 / 步行 / 飞行', '1 / 2 / 3'],
      ['移动 / 加速 / 跳跃', 'WASD / Shift / 空格'],
      ['飞行下降 / 上升', 'Q / E'],
      ['小地图 / 添加标注', 'M / N'],
    ],
  },
}

export function lobby(maps, launch, dialog) {
  const root = $('#lobby')
  let school = maps[0],
    mode = 'royale'
  root.innerHTML = `<div class="hall-bar">
    <div class="hall-logo">${$('#brand img').outerHTML}<span>校园游戏<small>CAMPUS GAMES</small></span></div>
    <div class="hall-tabs" aria-label="选择模式">${Object.entries(choices)
      .map(([code, m]) => `<button data-game="${code}">${icon(m.icon)}${m.name}</button>`)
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
  <div class="hall-foot"><span>单机模式</span><span>CAMPUS GAMES</span></div>`
  const render = () => {
    const current = choices[mode]
    $('#lobby h1').textContent = current.name
    $('.hall-kicker span').textContent = current.english
    $('#hall-info').textContent = current.detail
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
    const m = choices[mode]
    dialog(
      m.name + ' · 操作指南',
      '<p>' +
        m.intro +
        '</p>' +
        m.keys
          .map(([key, name]) => '<div class="line">' + key + '<kbd>' + name + '</kbd></div>')
          .join(''),
    )
  }
  $('#hall-full').hidden = !document.fullscreenEnabled
  $('#hall-full').onclick = () => $('#full').click()
  return (current, selected) => {
    if (current) school = maps.find((m) => m.id === current.id) || school
    if (selected) mode = selected
    render()
    root.hidden = false
  }
}
