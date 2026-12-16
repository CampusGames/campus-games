import './style.css'

function shuffled(items) {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

// The platform owns the 3D scene. This mode owns only its controls and progress.
export function start({ view, home, restart, settings }) {
  const { map, control } = view
  const targets = shuffled(map.places).slice(0, Math.max(1, settings.rounds || 3))
  const root = document.createElement('section')
  root.className = 'campus-hunt'
  root.innerHTML = `<div><button type="button">‹ 返回大厅</button><strong></strong></div>
    <section><b aria-live="polite"></b><div></div><small></small></section>`
  const title = root.querySelector('strong')
  const hint = root.querySelector('b')
  const answers = root.querySelector(':scope > section > div')
  root.querySelector('button').onclick = home
  root.querySelector('small').textContent = view.terrain.attribution?.label || map.credit || ''
  let index = 0
  function button(label, click) {
    const btn = document.createElement('button')
    btn.textContent = label
    btn.onclick = click
    answers.append(btn)
  }
  function round() {
    const target = targets[index]
    title.textContent = '校园寻宝　' + index + ' / ' + targets.length
    answers.replaceChildren()
    if (!target) {
      hint.textContent = '全部找到了！'
      button('再来一次', restart)
      button('返回大厅', home)
      return
    }
    control.jump(target, 'orbit')
    hint.textContent = '画面里是哪处地标？'
    const others = shuffled(map.places.filter((p) => p.id !== target.id)).slice(0, 2)
    for (const place of shuffled([target, ...others])) {
      button(place.name, (event) => {
        if (place.id !== target.id) {
          event.currentTarget.disabled = true
          hint.textContent = '再看看周围的建筑'
          return
        }
        index++
        round()
      })
    }
  }
  round()
  document.body.append(root)
  return {
    frame(_elapsed, now) {
      view.draw(now)
    },
    dispose() {
      root.remove()
    },
  }
}
