# 参与 Campus Games

欢迎提交新地图、修正标注、场景改动、展示层改进和自动化测试。请尽量让每个 PR 对应一所校园或一项通用能力。

## 先选投稿位置

| 想做什么 | 去哪里 |
| --- | --- |
| 纠正地标或提供照片 | 在校园漫游里打开「修改」，参考[素材投稿](docs/submissions.md) |
| 修复已有地图或玩法 | 向 [map-whu](https://github.com/CampusGames/map-whu)、[map-zgca](https://github.com/CampusGames/map-zgca) 或 [mode-royale](https://github.com/CampusGames/mode-royale) 提交 PR |
| 发布新作或自己的改编版 | 在自己账号下维护作品，可向 `community` 申请收录试玩链接。参见[创作者指南](docs/creators.md) |
| 调整大厅、渲染器、通用接口或创作工具 | 在本仓库提出 Issue 或提交 PR |

## 贡献新校园

1. 可以先搜索现有 Issue，看看是否已有同学在做同一所学校。已有独立仓库的作者可以提交[新地图提案](https://github.com/CampusGames/campus-games/issues/new?template=new-map.md)，附上仓库、固定版本、许可和维护方式。作者可以继续在原仓库开发。当前由维护者审核后通过 PR 接入，游戏不会自动拉取外部代码。
2. 在自己的分支中运行 `npm ci` 和 `npm run create:map -- my-campus`。按[地图格式](docs/maps.md)替换示例内容。试做后可导出到新目录，在独立仓库发布。
3. 在 `CREDITS.md` 写明作者、联系方式或仓库链接、模型和贴图的来源、许可及已知误差。在 `map.json` 的 `credit` 写简短署名。尚未确认授权的素材请只提供说明。
4. 更新预览，检查漫游与光圈对决能否启动，用 PR 附上测试结果和可分享的截图。使用 `scene.js` 时请说明自定义逻辑，方便代码审查。

## 贡献新玩法

在自己的仓库使用[玩法模板](docs/creators.md)，或在本仓库运行 `npm run create:mode -- my-mode`。修改 `src/modes/my-mode/` 下的规则、介绍、地图要求和署名。大厅自动发现玩法。PR 请说明获胜条件、适用地图和退出时的清理逻辑，附上试玩方法。可以参考 [mode-royale](https://github.com/CampusGames/mode-royale) 的规则测试。

## 地图修正

有实景资料时，可通过校园漫游的「修改」选点并附上已获授权、已脱敏的原件。详见[投稿与审核流程](docs/submissions.md)。请只在 PR 中包含可公开的模型改动和署名。

1. 先用搜索或小地图定位，在环绕和步行模式复现偏差。用「修改」记录位置、问题类别和核对依据，点「仅保存标注」。可从「修改 → 本机工具」导出 JSON 供其他人复查。
2. 仅调整视角、碰撞或附加物体时，用「修改 → 本机工具 → 地图微调」导出配置，检查差异后更新对应校园的 `map.json`。如果要修正建筑立面或地势，修改对应模型和适配器。避免把坐标硬编码到公共相机或工具栏。
3. 说明哪些数据来自测量、公开资料或推算，按 [地图格式](docs/maps.md) 更新署名和预览。仅提交有权再发布的内容，避免提交包含个人信息的照片、原始影像、访问令牌和用户本地草稿。
4. 针对可公开的地图运行 `npm run dev -- --mode public` 比对。本地模型的变更建议可先以文字说明提交，未核实再发布许可时不要上传该包、渲染截图或单文件版本。

## 代码检查

使用 Node.js 22.13+。先执行 `npm ci`。修改后执行 `npm run format`、`npm test`、`npm run build` 和 `npm run playtest`。首次执行浏览器测试前安装 `npx playwright install chromium`。若修改打包逻辑，再验证 `npm run offline` 和 `npm run playtest -- --offline`。

改动作品接口、模板或组合构建时，再运行 `npm run test:workshop` 验证独立创作、更新和回退。

请在 PR 中写明影响范围、复现步骤、验证结果和遗留误差。提交的原创代码沿用 [项目许可](LICENSE)，外部数据请单独列出许可。讨论请围绕可复核的事实和改进方案。
