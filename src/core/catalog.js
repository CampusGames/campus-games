// Registration data only. Game code is never imported from a community URL.
export function checkEntry(entry) {
  const { kind, owner, id, title, version, revision, repository, playUrl, creditsPath } = entry
  const text = (value) => typeof value === 'string' && value.length > 0 && value.length <= 240
  if (
    !['map', 'mode'].includes(kind) ||
    ![owner, id, title, version, revision, repository, playUrl, creditsPath].every(text)
  )
    throw Error('缺少作品信息或类型不支持')
  if (
    !/^[a-z\d-]{1,39}$/i.test(owner) ||
    !/^[a-z][a-z0-9-]{0,47}$/.test(id) ||
    !title.trim() ||
    title.length > 60
  )
    throw Error('作者、标题或标识无效')
  if (!/^\d+\.\d+\.\d+(-[.\w-]+)?$/.test(version) || !/^[a-f\d]{40}$/i.test(revision))
    throw Error('请填写作品版本与完整提交号')
  const repo = new URL(repository)
  if (
    repo.origin !== 'https://github.com' ||
    repo.username ||
    repo.password ||
    repo.search ||
    repo.hash ||
    !/^\/[\w-]+\/[.\w-]+$/.test(repo.pathname) ||
    repo.pathname.split('/')[1].toLowerCase() !== owner.toLowerCase()
  )
    throw Error('源码仓库与作者不匹配')
  if (!/^[\w./-]+\.md$/.test(creditsPath) || creditsPath.includes('..') || creditsPath.startsWith('/'))
    throw Error('许可说明路径无效')
  const site = new URL(playUrl)
  if (
    site.protocol !== 'https:' ||
    site.username ||
    site.password ||
    site.hostname === 'campusgames.github.io'
  )
    throw Error('试玩地址须使用独立 HTTPS 站点')
  return {
    kind,
    owner,
    id,
    title,
    version,
    revision,
    repository: repo.href,
    playUrl: site.href,
    creditsPath,
  }
}

export function catalog(entries) {
  if (!Array.isArray(entries)) throw Error('无法识别社区目录')
  const seen = new Set()
  return entries.map((raw) => {
    const entry = checkEntry(raw)
    const key = [entry.kind, entry.owner.toLowerCase(), entry.id].join('/')
    if (seen.has(key)) throw Error('重复的社区作品 ' + key)
    seen.add(key)
    return entry
  })
}
