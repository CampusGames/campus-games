# 创作、改编和发布校园游戏

只想指出某栋楼的位置有误，或补一张照片，可以直接用校园漫游的[素材投稿](submissions.md)。开发地图或游戏模式时，先确定作品交给谁维护。

| 目标 | 维护位置 | 合并后发生什么 |
| --- | --- | --- |
| 修复武汉大学、北京中关村学院、光圈对决、脉冲枪战或卡丁竞速 | 对 [map-whu](https://github.com/CampusGames/map-whu)、[map-zgca](https://github.com/CampusGames/map-zgca)、[mode-royale](https://github.com/CampusGames/mode-royale)、[mode-pulse](https://github.com/CampusGames/mode-pulse) 或 [mode-kart](https://github.com/CampusGames/mode-kart) 发 PR | 对应作品可以独立发布新版。官方游戏仍使用已选版本 |
| 新作品或独立改编版 | 作者自己的仓库 | 自行发布试玩页，可向 [community](https://github.com/CampusGames/community) 申请收录链接 |
| 通用地图接口、渲染器、校园漫游、大厅和构建工具 | [campus-games](https://github.com/CampusGames/campus-games) | 通过平台测试后随平台版本发布 |

平台只记录默认清单提交号。修复正式作品请向上表的独立仓库发 PR。平台运行时会自动校验缓存，请勿直接编辑 `.local/official/`。校园漫游仍由平台维护。

## 第一次创作

使用 Node.js 22.13 或更高版本。在含有 `scripts/compose.mjs` 的平台根目录执行以下命令。只想做地图或玩法时，只导出对应的那一项。目标目录必须尚不存在。

```sh
npm ci
npm run content:export -- map template ../map-ginkgo
npm run content:export -- mode template ../mode-hunt
(cd ../map-ginkgo && npm run rename:work -- ginkgo)
(cd ../mode-hunt && npm run rename:work -- hunt)
```

也可以在 [map-template](https://github.com/CampusGames/map-template) 或 [mode-template](https://github.com/CampusGames/mode-template) 选择 **Use this template** 创建自己的仓库。进入新仓库执行一次 `npm run rename:work -- 自己的短标识`。使用小写字母开头，后面可用小写字母、数字和连字符，最多 48 个字符。避开 `explore`、`lobby`、`play`、`royale`、`pulse` 和 `kart`。修复原作时保留原 ID。

在作品目录运行 `npm start`。默认从 `engine/`、`../campus-games/` 或 `../../campus-games/` 找平台，也可以设置 `CAMPUS_GAMES_ROOT` 指向平台的绝对路径。预览使用启动时的快照，改完源文件请重启。只有玩法时自动配上「银杏书院」，只有地图时自动提供「校园漫游」。

- 地图作者编辑 `src/maps/ginkgo/map.json`，参考[地图格式](maps.md)替换场景、地标和预览图。模板是虚构校园。
- 玩法作者从[校园寻宝](../templates/mode/)开始，编辑 `src/modes/hunt/mode.json` 的标题、操作说明和要求，在 `index.js` 里实现规则。大厅会自动读取已打包的模式。
- 两类作品都要更新 `CREDITS.md`，保留原作者、素材来源与许可。变更模型或地理数据前，核对作品自己的使用范围。中关村学院的授权说明见[地图署名](https://github.com/CampusGames/map-zgca/blob/v1.1.0/src/maps/zgca/CREDITS.md)，武大地理数据见[数据来源](https://github.com/CampusGames/map-whu/blob/v1.0.0/src/maps/whu/SOURCES.md)。

在作品仓库运行 `npm test` 和 `npm run build`。将 `dist-content/` 发布到自己的静态站点即可试玩。也可双击 `dist-content/campus-games.html` 断网体验。新建的本地目录需要由作者自行选择版本库和发布地址。不要提交构建产物或本机素材。

## 谁负责地图与玩法的兼容性

| 责任人 | 交付内容 | 出现问题时 |
| --- | --- | --- |
| 地图作者 | 准确的地标、步行点、边界、地形和碰撞，注明版本和已知误差 | 漫游也能复现的坐标或碰撞错误，优先报给地图仓库 |
| 玩法作者 | 声明最低条件，在满足条件的代表地图上试玩，说明尚未测试的组合 | 条件不足仍允许开始，或只有这个玩法在正确地图上出错，优先报给玩法仓库 |
| 平台维护者 | 统一接口，让构建检查、大厅与直达链接执行同一套条件 | 不同入口判断不一致，或公共接口升级导致多项作品同时失效，报给平台 |
| 官方发布维护者 | 确定要上线的具体版本，运行组合测试，复核受影响的玩法后发布 | 遇到回归先保持旧版本或退回上次通过的清单，再通知对应作者 |

例如「校园寻宝」要让玩家从至少两个地标里选出正确答案。作者在 `mode.json` 中添加下面的字段，新校园只要提供足够的地标即可参加检查。

```json
{ "requires": { "minPlaces": 2 } }
```

若剧情依赖武汉大学特定建筑，可再加 `"maps": ["whu"]` 限定校园。通用玩法尽量只声明必要条件。地图作者无需维护支持的全部游戏列表。v1 只检查地标数量和可选的校园 ID 范围，不能自动判定所有起点都安全、道路都连通或对局是否公平。

**先检查条件，再实际启动，最后试玩。** 在平台目录组合刚才的两个作品。

```sh
npm run check:compatibility -- ../map-ginkgo ../mode-hunt
npm run content:build -- ../map-ginkgo ../mode-hunt
npx playwright install chromium
npm run test:combinations
npm run preview:content
```

1. 第一条命令只读清单。组合构建会额外验证作品，输出 `dist-content/compatibility.json` 和 `content-versions.json`。后续构建会替换此输出目录。
2. 浏览器测试逐一尝试满足条件的组合，并核对不满足条件时是否禁用入口、原因是否正确。大厅保留当前选中的校园。浏览器测试通过仅表示能启动或按预期禁用。
3. 打开 [4190 预览](http://127.0.0.1:4190/#play/hunt/ginkgo) 实测出发点、地图边缘、完成一局、重开和退出。记录地图版本、玩法版本、平台提交号和结果。地图有更新时优先回测受影响的玩法，玩法有更新时优先回测声明支持的地图。

要试正式作品，用 `../campus-games-content/map-whu`、`../campus-games-content/map-zgca`、`../campus-games-content/mode-royale`、`../campus-games-content/mode-pulse` 和 `../campus-games-content/mode-kart` 等实际路径替换参数。只组合已审查的本地源码，地图和玩法可以包含 JavaScript，构建目录不提供代码隔离。

## 玩法接口 v1

- 根目录的 `package.json` 用 `version` 指定发布版本，`campusGames` 中的 `kind` 为 `map` 或 `mode`，`apiVersion` 为 1，`id` 与作品目录和清单一致。
- [mode.json 示例](../templates/mode/mode.json)包含名称、排序、图标、操作提示、加载提示和可选配置。完整校验见 [games.js](../src/core/games.js)。
- `index.js` 导出 `start({ view, home, restart, settings })`，可异步初始化。通过 `view.map.places` 访问地标，`view.control` 操作相机。`home()` 返回大厅，`restart()` 重新开始。`settings` 来自该玩法自己的清单。
- 返回包含 `frame(elapsed, now)` 和 `dispose()` 的对象。帧时间单位为秒，按需调用 `view.draw(now)`。退出时清理自己创建的 DOM、事件、计时器和音频，平台负责释放共享场景。
- 漫游直达链接为 `#whu` 或 `#whu/poi-1`，光圈对决保留 `#royale/whu`，其他玩法用 `#play/<玩法ID>/<地图ID>`，如卡丁竞速的 `#play/kart/whu`。

## 申请收录与上线

作者可以随时发布自己的站点。按 [community 的登记格式](https://github.com/CampusGames/community) 提交一份 JSON，写明源码固定提交、署名、版本和独立的 HTTPS 试玩页面。收录后玩家点击链接会在新标签页前往作者站点。社区目录只显示登记信息，主站不会从目录加载作者脚本。离线包不依赖社区站点。

平台已支持分开配置社区目录和官方组合。详细操作见[版本发布与回退](content-release.md)。
