# 官方作品的发布与回退

本页供发布维护者使用。玩家创作与投稿见[创作者指南](creators.md)。

## 本地复核

把 `community`、`map-whu`、`map-zgca` 和 `mode-royale` 放在同一个父目录中。以下命令假定它们放在与平台同级的 `campus-games-content/` 下。从平台根目录运行。

```sh
npm ci
npm test
npx playwright install chromium
npm run test:workshop
npm run content:build -- ../campus-games-content/community/official.lock.json
npm run test:combinations
npm run preview:content
```

- `npm run build` 使用主仓内置作品，输出 `dist/`，供迁移期回退。
- `npm run content:build` 使用指定的独立作品，输出 `dist-content/`。不会覆盖内置源文件。校园漫游始终由平台提供。双击输出中的 `campus-games.html` 可断网试玩。
- `npm run test:combinations` 读取上次组合构建生成的 `compatibility.json`，逐项检查大厅、禁用原因、加载和首帧。实际游玩再检查碰撞、出生点、重开和退出。详见[责任分工](creators.md#谁负责地图与玩法的兼容性)。
- 导出工具读取当前工作区。`npm run content:export -- map whu ../new-copy` 只写入新目录，忽略本机覆盖包。首次发布前请核对当前未提交的改动、许可证、作者署名和新仓库历史起点。导出不会带走平台的 Git 历史。

## 先开社区目录，再按需启用独立版本

1. 先发布支持接口 v1 的平台版本，记录完整提交号。保持 `CAMPUS_CONTENT_REF` 为空时，线上构建仍走内置路径。
2. 发布模板和审核过的作品。将两个模板仓库设为 GitHub 模板仓库，方便作者创建副本。作者可自行选择静态托管，使用随作品提供的 Pages 工作流时需填写下表的 `CAMPUS_GAMES_REF`。作品的独立站点可自行迭代。
3. 发布 `community` 后，其工作流提供 `catalog.json`。验证实际地址能从主站读取，再在平台设置 `VITE_COMMUNITY_URL` 并重新构建。之后收录作品只影响社区目录。失败或无条目时，玩家仍可进入内置游戏。
4. 如需用独立仓库取代内置版本，先为各官方作品创建与 `package.json` 一致的标签，例如 `v1.0.0`。核对已审核源码与 `official.lock.json` 完全一致，提交清单到 `community`。在主仓填写对应的 `CAMPUS_CONTENT_REF`，从 `main` 手动运行 **Publish Campus Games**。当前流程从公开仓库读取内容，未配置跨仓私有访问。

| 设置位置 | 仓库变量 | 取值 |
| --- | --- | --- |
| 作品仓库 | `CAMPUS_GAMES_REF` | 已发布的 **campus-games** 平台提交号，40 位 |
| 平台仓库 | `VITE_COMMUNITY_URL` | 可选的社区 JSON 地址，如 `https://campusgames.github.io/community/catalog.json`。留空隐藏入口 |
| 平台仓库 | `CAMPUS_CONTENT_REF` | 可选的 **community** 清单提交号，40 位小写十六进制。留空使用内置作品 |

社区登记和官方选版分开。站点不会将社区 JSON 当作代码执行，官方构建只拉取所选清单中的 `CampusGames/map-<id>` 与 `CampusGames/mode-<id>`，核对版本、源文件路径与字节摘要后再构建。打包完成后执行组合启动测试，测试失败会停止部署。摘要只校验作品源码目录，不替代源代码、素材和工作流审查。

## 更新某一张地图或某一个玩法

1. 在对应作品仓库合并和验证改动，更新 `package.json` 版本，准备对应的新标签。其他仓库保持此前审核的版本。更新作品不会自动更新主站。
2. 使用新文件名生成候选清单。每次都列出本次要发布的全部作品，避免漏掉仍需保留的内容。生成器拒绝覆盖现有清单。

```sh
works=../campus-games-content
npm run content:lock -- "$works/community/next.lock.json" "$works/map-whu" "$works/map-zgca" "$works/mode-royale"
npm run content:build -- "$works/community/next.lock.json"
npm run test:combinations
npm run preview:content
```

3. 比对新旧清单，检查只有预期作品的版本和摘要改变。试玩通过后，以 PR 将候选清单的内容更新到 `community/official.lock.json`，不保留临时清单。审核合并后，更新平台的 `CAMPUS_CONTENT_REF` 并重新运行发布工作流。记录平台提交号、清单提交号和各作品版本。
4. 若作品有问题，把变量改回之前通过的清单提交号，确保旧标签仍存在并重新部署。若平台接口也已升级，同步选择之前验证过的平台版本。紧急情况下可清空变量重新构建内置版本。本地回退还需要把各作品源码切回旧清单指定的版本，单独换回清单不会改写本地源码。
