# 官方作品的发布与回退

本页供发布维护者使用。玩家创作与投稿见[创作者指南](creators.md)。

## 默认版本

安装 Git 和 Node.js 22.13+ 后运行 `npm ci` 和 `npm start`。平台用 [official.ref](../official.ref) 指定的 40 位提交号获取 `CampusGames/community` 中的 `official.lock.json`。若设置了 `CAMPUS_CONTENT_REF`，本次运行优先使用该提交号。

首次运行需联网。平台按标签获取仓库，逐个校验实际文件与 SHA-256，再将完整版本放进已忽略的 `.local/official/<提交号>/`。重复启动时重新验证本机缓存，无需联网。`npm run content:sync` 可提前准备。若缓存被手动更改，先备份并移走对应版本目录，再执行同步。已有的私有覆盖包仍在 `src/maps/zgca/local/`，仅用于本机预览与本机离线包。

## 本地复核

把 `community`、`map-whu`、`map-zgca`、`mode-royale`、`mode-pulse` 和 `mode-kart` 放在同一个父目录中。以下命令假定它们放在与平台同级的 `campus-games-content/` 下。从平台根目录运行。

```sh
npm ci
npm test
npx playwright install chromium
npm run test:workshop
npm run content:build -- ../campus-games-content/community/official.lock.json
npm run test:combinations
npm run preview:content
```

- `npm run build` 自动获取锁定版本并输出 `dist/`。主仓不保存官方地图与独立玩法源码。
- `npm run content:build` 使用指定的独立作品，输出 `dist-content/`。不会修改任何作品仓库。校园漫游始终由平台提供。双击输出中的 `campus-games.html` 可断网试玩。
- `npm run test:combinations` 读取上次组合构建生成的 `compatibility.json`，逐项检查大厅、禁用原因、加载和首帧。实际游玩再检查碰撞、出生点、重开和退出。详见[责任分工](creators.md#谁负责地图与玩法的兼容性)。
- 导出工具读取当前工作区。`npm run content:export -- map whu ../new-copy` 只写入新目录，忽略本机覆盖包。首次发布前请核对当前未提交的改动、许可证、作者署名和新仓库历史起点。导出不会带走平台的 Git 历史。

## 线上配置

平台 Pages 会验证锁定的源码和兼容性，在浏览器中启动各组合后才部署。独立模板的发布流程与社区登记互不依赖。运行作品自己的页面发布工作流前，在该仓库选择 GitHub Actions 作为 Pages 来源。

| 设置位置 | 仓库变量 | 取值 |
| --- | --- | --- |
| 作品仓库 | `CAMPUS_GAMES_REF` | 已发布的 **campus-games** 平台提交号，40 位 |
| 平台仓库 | `VITE_COMMUNITY_URL` | 可选的社区 JSON 地址，如 `https://campusgames.github.io/community/catalog.json`。留空隐藏入口 |
| 平台仓库 | `CAMPUS_CONTENT_REF` | 可选的 **community** 清单提交号，40 位小写十六进制。留空使用 `official.ref` |

社区登记和官方选版分开。站点不会将社区 JSON 当作代码执行，官方构建只拉取所选清单中的 `CampusGames/map-<id>` 与 `CampusGames/mode-<id>`，核对版本、源文件路径与字节摘要后再构建。打包完成后执行组合启动测试，测试失败会停止部署。摘要只校验作品源码目录，不替代源代码、素材和工作流审查。

## 更新某一张地图或某一个玩法

1. 在对应作品仓库合并和验证改动，更新 `package.json` 版本，准备对应的新标签。其他仓库保持此前审核的版本。更新作品不会自动更新主站。
2. 使用新文件名生成候选清单。每次都列出本次要发布的全部作品，避免漏掉仍需保留的内容。生成器拒绝覆盖现有清单。

```sh
works=../campus-games-content
npm run content:lock -- "$works/community/next.lock.json" "$works/map-whu" "$works/map-zgca" "$works/mode-royale" "$works/mode-kart" "$works/mode-pulse"
npm run content:build -- "$works/community/next.lock.json"
npm run test:combinations
npm run preview:content
```

3. 比对新旧清单，检查只有预期作品的版本和摘要改变。试玩通过后，以 PR 将候选清单的内容更新到 `community/official.lock.json`，不保留临时清单。审核合并后，更新平台的 `CAMPUS_CONTENT_REF` 并重新运行发布工作流。记录平台提交号、清单提交号和各作品版本。
4. 若作品有问题，把变量改回之前通过的清单提交号，确保旧标签仍存在并重新部署。若平台接口也已升级，同步选择之前验证过的平台版本。若要同步更新所有开发者的默认版本，请在平台单独提交 `official.ref` 的变更。作者自己的仓库和本机素材始终保持原样。
