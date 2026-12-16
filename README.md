# <img src="src/assets/campus-games.svg" width="40" align="middle" alt="" /> 校园游戏 · Campus Games

[**在线试玩**](https://campusgames.github.io/campus-games/) · [English](README.en.md) · [制作地图](docs/maps.md) · [独立发布地图与玩法](docs/creators.md) · [贡献指南](CONTRIBUTING.md) · [来源与许可](NOTICE.md)

Campus Games 是一个可以自己添加地图的 3D 校园游戏平台。在浏览器里漫游武汉大学和北京中关村学院、提出地图改进建议，参加 4 对 4 的脉冲枪战，在光圈对决中挑战 11 名 AI 对手，或驾驶卡丁车与 5 名对手竞速三圈。无需注册，三维场景需要 WebGL 2。

| 校园 | 范围 | 地标 | 在线体验 |
| --- | --- | --- | --- |
| 武汉大学 | 珞珈山校区，含三个学部 | 34 | [校园漫游](https://campusgames.github.io/campus-games/#whu) · [光圈对决](https://campusgames.github.io/campus-games/#royale/whu) · [脉冲枪战](https://campusgames.github.io/campus-games/#play/pulse/whu) · [卡丁竞速](https://campusgames.github.io/campus-games/#play/kart/whu) |
| 北京中关村学院 | 大牛房校区 C 区、D 区及周边，含 C2 学生公寓 | 32 | [校园漫游](https://campusgames.github.io/campus-games/#zgca) · [光圈对决](https://campusgames.github.io/campus-games/#royale/zgca) · [脉冲枪战](https://campusgames.github.io/campus-games/#play/pulse/zgca) · [卡丁竞速](https://campusgames.github.io/campus-games/#play/kart/zgca) · [C2 正门](https://campusgames.github.io/campus-games/#zgca/c2) |

中关村学院已更新晴日光照和玻璃反射。直接走进[学院入口](https://campusgames.github.io/campus-games/#zgca/gate)、[D5 中庭跨桥](https://campusgames.github.io/campus-games/#zgca/d5hall)、[D3 千人报告厅](https://campusgames.github.io/campus-games/#zgca/d3hall)或[桥下茶舍](https://campusgames.github.io/campus-games/#zgca/tea)。

![武汉大学樱顶，三维场景渲染](https://raw.githubusercontent.com/CampusGames/map-whu/v1.0.0/src/maps/whu/preview.webp)

## 开始使用

从源码启动需要 Git 和 Node.js 22.13 或更高版本。首次运行 `npm start` 需要联网。平台按 [official.ref](official.ref) 指定的社区清单获取[武汉大学](https://github.com/CampusGames/map-whu)、[北京中关村学院](https://github.com/CampusGames/map-zgca)、[光圈对决](https://github.com/CampusGames/mode-royale)、[脉冲枪战](https://github.com/CampusGames/mode-pulse)和[卡丁竞速](https://github.com/CampusGames/mode-kart)。校验通过后缓存在 `.local/official/`，之后可断网启动。校园漫游由平台提供。

```sh
git clone https://github.com/CampusGames/campus-games.git
cd campus-games
npm ci
npm start
```

保持终端运行，打开 [游戏首页](http://127.0.0.1:4188/)，或直接进入武汉大学的[校园漫游](http://127.0.0.1:4188/#whu)和[光圈对决](http://127.0.0.1:4188/#royale/whu)。这些地址只在本机有效。下次运行 `npm start` 即可。Mac 用户也可双击 `start-campus-games.command`。浏览器不支持 WebGL 2 时，可在提示页切换到校园平面图。

如果已有生成的 `campus-games.html`，用浏览器打开即可离线游玩。解压网页版后也可以双击其中的 `index.html`，请保留旁边的 `campus-games.html`。

## 制作自己的校园

想在自己的仓库开发和发布作品，或给现有地图、玩法提交改进，可以从[创作者指南](docs/creators.md)开始。它包含可直接试玩的「银杏书院」地图和「校园寻宝」玩法示例。下面的命令适合在平台仓库内试做地图。

安装依赖后，在项目根目录运行以下命令。把 `my-campus` 换成你的校园标识。

```sh
npm run create:map -- my-campus
npm run dev
```

在终端显示的开发地址后加 `#my-campus` 打开虚构的「银杏书院」。修改 `src/maps/my-campus/map.json` 里的校名和地标，再试着移动 `scene.js` 中的图书馆。示例自带预览和碰撞，已有同名目录时命令会停止。

请在独立仓库发布新校园，也可以通过[新地图提案](https://github.com/CampusGames/campus-games/issues/new?template=new-map.md)介绍你独立维护的地图仓库。详见[贡献指南](CONTRIBUTING.md)。

## 运行和分发

改代码时运行 `npm run dev`，按终端显示的地址打开。执行 `npm run offline` 刷新项目根目录的单文件。执行 `npm run build` 生成可在子路径部署的公开目录 `dist/`，含独立的公开版离线文件。用 `npm run preview` 在本地验证。含本机模型的 `dist-local/` 与根目录 `campus-games.html` 请留在本机。

推送到 `main` 后，[Pages 工作流](.github/workflows/pages.yml)会从干净的仓库运行单元测试、构建并发布 `dist/`。发布前会检查所有地图与玩法组合能否启动。[下载单文件版](https://campusgames.github.io/campus-games/campus-games.html)后可以离线使用。

### 可选：在本机试用北京中关村学院的上游版本

直接游玩无需导入。要对比上游模型时，以下命令会刷新 `src/maps/zgca/local/` 中的场景和配图，只影响本机版本。也可将导入参数替换为已有上游仓库的路径。

```sh
git clone https://github.com/liwenyu2002/zgca-campus-3d.git .local/zgca-campus-3d
git -C .local/zgca-campus-3d checkout 9ef998432e31c551c5e43614bd0ea165424a1add
npm run import:zgca -- .local/zgca-campus-3d
npx playwright install chromium
npm run previews -- zgca --overview
npm run offline
```

`npm run offline` 会生成 `campus-games.html`，内含本机可用的地图、贴图和程序。公开版保留获授权的实时模型与场景配图，不含上游光追全景、原站界面和自动导览。公开构建会跳过 `local/` 中的覆盖包。详见[来源说明](NOTICE.md)。

## 卡丁竞速

在首页选择「卡丁竞速」和校园，进入赛道选好车色后开始比赛。[武汉大学的樱花环线](https://campusgames.github.io/campus-games/#play/kart/whu)和[北京中关村学院的学园疾风](https://campusgames.github.io/campus-games/#play/kart/zgca)各跑三圈，浏览器按校园保存最佳成绩。

W 加速，S 刹车，A / D 控制走线。转弯时按住 Shift 漂移，出现火花后松开小喷。青色箭头能加速并补充能量，氮气满后按空格喷射。R 回正，Esc 或 P 暂停。触屏默认自动加速。更多操作见[玩法仓库](https://github.com/CampusGames/mode-kart)。

## 脉冲枪战

在大厅选择「脉冲枪战」和校园，或直接进入[武汉大学九一二操场](https://campusgames.github.io/campus-games/#play/pulse/whu)或[北京中关村学院西侧足球场](https://campusgames.github.io/campus-games/#play/pulse/zgca)。两张地图都使用固定范围的虚拟竞赛场地。你和 3 名电脑队友组成蓝队，与 4 名电脑对手比赛。每次淘汰得 1 分，先得 20 分或 4 分钟结束时领先的队伍获胜，比分相同则为平局。

开局选择主武器、手枪、头盔和背心。五个类别各有 4 款原创型号。游戏按头部、躯干、手臂和腿部分别计算伤害，头盔和背心有各自的耐久。出局后自动重返赛场并补满装备。按 B 可调整装备，比赛中切换护具不会恢复耐久。

- WASD 移动，Shift 加速，空格跳跃，按住 C 下蹲。
- 鼠标转向，左键射击，按住右键瞄准，R 换弹，1 / 2 切换主副武器。浏览器不支持鼠标锁定时可拖动视角，或用方向键转向，J 射击，F 切换瞄准。
- 3 / 4 / 5 分别使用手雷、烟雾弹和闪光弹。也可按 T 切换，G 使用。P 暂停，可查看伤害统计并分别调整转向和开镜灵敏度。L 重试锁定鼠标，M 切换声音。
- 手机建议横屏。左侧摇杆移动，右侧拖动转向，点按屏幕按钮操作。点击右下角装备名切换主副武器，点击弹量换弹。

[独立玩法源码](https://github.com/CampusGames/mode-pulse) · [下载离线版](https://campusgames.github.io/mode-pulse/campus-games.html)

## 光圈对决

首页选择校园和「光圈对决」，点击「开始对决」加载场景。进入光圈后，与 11 名机器人同场对战。每局从首个步行地标附近的连通区域开始，安全区分四次收缩。圈外会持续消耗护盾，最后留在场上的参赛者获胜。蓝色补给恢复护盾，黄色补给短时提高脉冲频率。

| 操作 | 按键 |
| --- | --- |
| 移动、加速、跳跃 | WASD、Shift、空格 |
| 环顾 | 移动鼠标，浏览器无法锁定指针时拖动或使用方向键 |
| 发射能量脉冲、充能 | 左键或 J、R，能量耗尽后自动充能 |
| 暂停、音效 | Esc 或 P 暂停，M 切换音效 |
| 触屏 | 左侧摇杆移动，拖动画面环顾，点按跳跃或按住脉冲 |

按暂停可重开或返回首页。链接末尾使用 `#royale/zgca` 或 `#royale/whu` 可直接打开对应校园的对战准备界面。

## 校园漫游

点击左上角的校园游戏标志返回首页。

| 操作 | 方法 |
| --- | --- |
| 切换校园 / 查找地标 | 点击左上角校名可切换校园。点地图上的地标名称或「校园地标」列表中的地点即可跳转。按 `/` 搜索，回车前往首个结果 |
| 环绕浏览 | `1`，左键旋转，右键或 Shift 拖动平移，滚轮缩放。E 上升，Q 下降，按住 Shift 加速。升降时保持观察角度和距离 |
| 高度微调 | 环绕和飞行时，点击右侧上下箭头微调高度，长按连续升降 |
| 步行漫游 | `2`，WASD 移动，拖动或方向键环顾，Shift 加速，空格跳跃（落地后可再次起跳），F 操作附近的附加门 |
| 自由飞行 | `3`，移动方式同步行，Q 下降，E 上升，可穿过模型检查内部 |
| 重新定位 | H 回初始视角，点击罗盘恢复正北，点击小地图跳转 |
| 小地图 | 拖动平移，滚轮、双指或加减按钮缩放。点击定位按钮恢复跟随。M 展开或收起，拖左上角手柄移动窗口，点击手柄归位 |
| 快捷操作 | 右上角的相机、全屏和问号图标可直接截图、切换全屏和打开操作指南。浏览器不支持全屏时隐藏全屏按钮 |
| 查看 | 按 L 或点「查看」切换图层。光照、雾度、饱和度和旋转速度在「更多显示设置」中 |
| 修改 | 按 N 或点「修改」，在场景或小地图上选点，写下建议即可提交，也可以附上照片、视频或 PDF 图纸。按 Esc 取消选点 |
| 触屏 | 单指旋转，双指缩放和平移，步行与飞行使用摇杆。窄屏下地标列表可展开 |

### 提交地图改进建议

例如要补建 C2 楼三层电梯厅，可以点选楼的位置，写清楼层和朝向，直接提交建议。也可附上已脱敏且有权提供的参考资料。一次最多 10 个文件，合计 100 MB。维护者可下载含单点标注、视角和原件的 ZIP。请勿在公开 Issue 或 PR 中上传原始资料。

`npm start` 自带[本机收件箱](http://127.0.0.1:4188/admin/)，临时管理员密钥显示在终端。公开站点需另行接入收件服务，未配置时和单文件版均可导出 ZIP 私下转交。详见[投稿、审核与部署](docs/submissions.md)。

### 地图如何更新

同一发布版本的玩家加载相同的地图。浏览器里的旧地图草稿和个人标注不再参与加载，图层开关和画面设置只影响当前浏览。

管理员在收件箱点「查看位置」还原选点和视角，核对建议与附件。采纳后，在对应校园的地图仓库修改配置或模型，测试并[发布新版](docs/content-release.md)。玩家提交建议时地图保持原样，站点发布后刷新即可看到更新。

## 开发和验证

```sh
npm test
npm run build
npx playwright install chromium
npm run playtest
npm run offline
npm run playtest -- --offline
```

- `src/maps/<id>/` 用于本机试做地图。Vite 自动发现目录，模型和地形按需加载。
- `src/core/` 提供相机、坐标、地表、碰撞和标注规则。与 Three.js 和 DOM 分离。
- `src/view/` 提供渲染、光照、材质、GLB 适配、附加物体及检查图层。
- `src/ui/` 与 `src/main.js` 提供首页、模式切换和地图查看器。
- 修改正式地图或玩法请向上方独立仓库发起 PR。升级和回退见[发布说明](docs/content-release.md)。
- `npm run previews -- my-campus` 根据现有场景重新渲染预览和地标照片，会覆盖同名预览。加 `--public` 选公开版。加 `--overview` 则同时重建顶部正射图。

模型未经实测认证，无法保证楼层、道路、植被、材质或碰撞准确。请勿将模型用于导航或测量。
