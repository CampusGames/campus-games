import { catalog } from '../core/catalog.js'
import { $, esc } from './icons.js'

const url = import.meta.env.VITE_COMMUNITY_URL
export function community(button, dialog) {
  if (!url || location.protocol === 'file:' || ['offline', 'portable'].includes(import.meta.env.MODE))
    return
  button.hidden = false
  button.onclick = async () => {
    dialog('社区作品', '<div id="catalog" role="status">正在读取作品目录…</div>')
    const box = $('#catalog')
    try {
      const response = await fetch(url, {
        credentials: 'omit',
        cache: 'no-cache',
        signal: AbortSignal.timeout(7000),
      })
      if (!response.ok) throw Error()
      const data = await response.json()
      if (data.apiVersion !== 1) throw Error()
      const items = catalog(data.entries)
      if (!items.length) {
        box.textContent = '暂时没有收录作品，欢迎提交你的校园或玩法。'
        return
      }
      const link = (href, name) =>
        `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(name)}</a>`
      box.innerHTML = items
        .map((item) => {
          const { title, owner, version, repository, playUrl, revision, creditsPath } = item
          if (new URL(playUrl).origin === location.origin) throw Error()
          return `<article><h3>${esc(title)}</h3><p>${item.kind === 'map' ? '校园地图' : '游戏模式'} · ${esc(owner)} · v${esc(version)}</p>
          <p>${link(playUrl, '前往 ' + new URL(playUrl).host + ' 试玩')}</p>
          ${link(repository + '/tree/' + revision, '源码')} · ${link(repository + '/issues', '反馈')} · ${link(repository + '/blob/' + revision + '/' + creditsPath, '署名与许可')}</article>`
        })
        .join('<hr>')
    } catch {
      box.textContent = '暂时无法读取社区目录，请稍后重试。内置校园仍可进入。'
    }
  }
}
