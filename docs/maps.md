# Campus Games 地图包 v1

[JSON Schema](map.schema.json) 是配置格式的来源。仓库在发布前按此格式校验地图配置。坐标为地图本地米制坐标，右手系，X 向东，Y 向上，Z 向南。角度使用弧度。

## 新建地图

需要在自己的仓库中开发、发布或改编地图时，先看[独立作品流程](creators.md)。两种方式共用下方的地图格式。

在项目根目录执行一次 `npm ci`，然后运行以下命令。

```sh
npm run create:map -- my-campus
npm run dev
```

生成器把[银杏书院模板](../templates/map/)复制到 `src/maps/my-campus/`，更新地图标识与 Schema 路径。已存在的目录会保留原样。模板目录不会进入默认游戏。开发地址末尾添加 `#my-campus` 可直接漫游，添加 `#royale/my-campus` 可测试光圈对决。

更换校园时，先编辑 `map.json` 的校名、边界和地标，保留与目录名一致的 `id`。若要导入自己的 GLB，请移除示例的 `scene.js`，否则游戏仍会加载示例场景。更新 `CREDITS.md` 后重新生成预览并校验。

```sh
npx playwright install chromium
npm run previews -- my-campus --overview
npm run check:maps
```

预览命令会覆盖同名图片。地标改名后，删除对应旧 ID 的缩略图，避免将无关素材打进发布包。

### 地图文件

每所学校在 `src/maps/<id>/` 新建独立目录，使用小写字母开头的短标识。包含以下文件。

| 文件 | 作用 |
| --- | --- |
| `map.json` | 地图信息、边界、初始视角、地标和附加物体 |
| `model.glb` 或 `scene.js` | 平地模型可直接使用自包含 GLB。自定义地形和分层建筑可使用适配器。两者都有时优先适配器 |
| `preview.webp` | 选图时的场景图，推荐比例 1.57 |
| `CREDITS.md` | 作者、数据来源、使用许可和已知误差 |
| `<地标 id>.webp`、`overview.webp` | 可选。列表缩略图、正北向上且覆盖 bounds 全域的正方形俯视图 |

外部模型可在目录中提供 `adapter.js` 和导入脚本。导入脚本在 `local/` 生成 `scene.js` 并放置模型依赖和图片，沿用校园目录中的 `map.json`。同一校园只注册一次。本机有覆盖包时优先使用它，公开构建始终排除 `local/`。若有内置场景，公开版使用内置场景，否则隐藏该校园。可参考北京中关村学院的接入方式。

可在添加配置和模型后执行 `npm run previews -- example` 生成预览，随后运行 `npm run check:maps`。没有模型时也可先写一个适配器，自行搭建可交互场景。已有地图目录无需再向中央列表注册。

```json
{
  "$schema": "../../../docs/map.schema.json",
  "version": 1,
  "id": "example",
  "order": 3,
  "name": "示例校园",
  "subtitle": "示例城市 · 主校区",
  "bounds": { "x": 0, "z": 0, "size": 200 },
  "home": { "target": [0, 4, 0], "orbit": [0.45, 0.6, 95] },
  "places": [
    {
      "id": "gate",
      "name": "校门",
      "target": [0, 3, 8],
      "orbit": [0, 0.27, 35],
      "walk": [0, 18, 0]
    }
  ],
  "objects": [
    {
      "id": "entry-door",
      "type": "door",
      "name": "通行门",
      "base": [0, 0, 15],
      "dimensions": [3, 2.4, 0.18],
      "angle": 0,
      "color": "#55768a"
    }
  ],
  "display": { "light": 100, "fog": 100, "saturation": 100 }
}
```

- `bounds` 以 x、z 为中心，size 为正方形边长。应覆盖全部地标目标和步行点。地图可在边界外绘制远景。
- `target` 是环绕观察中心 [x, y, z]。`orbit` 是 [方位角, 仰角, 距离]，方位零时相机位于目标南侧，正角转到东侧。初始视角与地标共用同一格式。
- `walk` 为 [x, z, 水平朝向, 可选脚底标高]，朝向零看北，正角朝东。分层场景可指定地下或桥面标高。步行时眼高 1.68 米。
- 地标可另设 `walkPitch`，指定步行抵达时的仰角（弧度，正值抬头，范围为 -1.535 到 1.535）。省略时视线水平。
- `objects` 是叠加在底图上的附加物体。底面中心为 base，dimensions 是宽、高、深。angle 绕 Y 轴。box 有实体和碰撞，barrier 仅阻挡通行，door 打开时同步隐藏和移除碰撞。它们各自有独立的 ID，不能与地标重复。
- `display` 为可选校正值，默认三项均为 100。不要用替换整个查看器的方式改变某个学校的显示。
- 建议包中的 `review.json` 记录单次选点和视角。管理员复查时需匹配场景版本（`standard` 或 `local`）。玩家的浏览器草稿不会覆盖发布的地图。

## 本机补充地标

有本机模型 `local/scene.js` 时，可把补充地标放在同级的 `local/places.json` 数组内。每项格式与 `map.json` 的 `places` 相同，标识须与基础地图和附加物体互不重复。缩略图用 `local/<地标 id>.webp`。本机地标与正式版同 ID 时，本机预览保留本机配置，每个地标只列一次。公开构建只读取正式地图的地标和图片。本机可通过 `#校园标识/地标标识` 直接进入地标。

北京中关村学院的本机适配器还会检测 `local/interior.js`。如存在，就在基础场景加载后调用 `install(terrain)`，可在这里追加几何、步行层与碰撞。此时尚未执行首次步行查询，适合添加静态物体。

## GLB 接入

导出前应用变换、以米为单位，将地面放在 Y=0。打包所有纹理，使用自包含、未开启外部解码器压缩的 GLB。材质用 glTF 金属度和粗糙度工作流，颜色贴图使用 sRGB，数据贴图使用线性空间。优先复用材质，合并重复结构，按片区划分大场景。

节点或父组以 `Ground_` 开头表示地表，`Tree_` 表示植被，`Block_` 表示不可见的轴对齐碰撞盒。没有这些前缀的绘制为建筑。GLB 简易适配器提供 Y=0 的平地步行与显式碰撞盒，旋转墙体可使用配置中的 barrier。坡地、多层连桥或下沉庭院建议使用下方接口。

## 自定义场景接口

`scene.js` 输出 `createScene(map)`，可以返回 Promise。按校园首次打开时创建，切换时保留以便复用。不得接管页面、输入、动画循环或创建独立的主渲染器。

```js
import { scenery } from '../../view/scenery.js'

export function createScene(map) {
  const { box, tree, finish } = scenery(map)
  box(0, -0.2, 0, 200, 0.2, 200, 0xcad9ba)
  box(-12, 0, -16, 20, 10, 12, 0xe1d9cb, true)
  tree(6, 0)
  return finish()
}
```

`scenery` 是小型平地场景的辅助工具，四分之一米采样，不宜直接覆盖公里级校区。大型地图可参考武汉大学，将高程和阻挡掩码分别存储。适配器返回的对象遵循以下约定。

| 字段 | 契约 |
| --- | --- |
| scene | Three.js Scene，使用共享三个坐标轴和同一米制比例。提供 HemisphereLight 和 DirectionalLight |
| height(x, z) | 有限数字，地表标高，用于环绕、定位和通行层 |
| walk(x, z, previous) | 返回可站立的脚底 Y，受阻时返回 null。previous 可选，供跨层步道判断 |
| update(time, camera) | 可选，每次绘制前执行，时间以秒计，可更新细节层次和阴影 |
| far | 可选，透视相机的远裁剪距离 |
| nativeLighting | 可选，设为 true 保留地图提供的天空、光源与雾，使反射贴图和实际光照一致 |
| createRenderPass(renderer) | 可选，每次进入场景时创建材质模式的绘制对象。提供 draw(scene, camera) 和 dispose()，可用 pending 请求停下后再绘制一帧。绘制结束时须恢复原渲染目标 |
| animated | 可选，当前视野内有动态物体时返回 true。漫游静止时至多每秒额外绘制 24 帧 |
| placeFov(place, aspect) | 可选，为特定地标返回步行视角的垂直视场角（度）。返回 undefined 时沿用原有跳转规则 |
| attribution | 可选，提供 label、sources、dataURL 供查看器显示署名与下载数据 |

给网格设置 `userData.layer` 为 structure、ground、trees 或 other。白模和线框面向建筑和地面，植被独立切换。复用 `src/view/standard.js` 的天空、日光、远雾和材质辅助函数。标准材质角色含 stone、facade、tiles、terrain。保留真实建筑风格，统一尺度、亮度基准和观察条件。

## 验收建议

检查不同校区切换后缩放、罗盘、地标、俯视图和碰撞是否一致。每个地标试一次环绕和落地，检查是否穿墙、悬空或卡在楼梯。植物和玻璃近看时注意深度冲突。用材质和白模各留一张可复现的对比图。对资料不足的区域记录估算依据，保留原始署名，不把推测当实测。
