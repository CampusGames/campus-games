# 武汉大学

地图来自用户提供的 WHU 初版。沿用原有的建筑轮廓、高程网格和地表底图。校园道路、绿化与沿街入口根据初版 OSM 数据重新生成。地标、封面与俯视图均取自实时三维场景。

完整的地理数据、影像参考与署名见 [SOURCES.md](SOURCES.md)。© OpenStreetMap contributors。[campus.json](campus.json) 是 OSM 派生数据库，保留 [ODbL 1.0](https://www.openstreetmap.org/copyright)。在查看器中可通过左下角的来源入口查看资料并下载数据库。地理数据不纳入根目录的代码许可。

## 道路和绿化

日常开发直接使用仓库里的 `campus.json`。更新数据时，可在装有 Python 3.10+、Shapely 2.1 和 GEOS 3.11+ 的环境中运行以下命令。它读取目录内的 OSM XML 文件，保留原有建筑、地形坐标及水面，重写地图包的 `campus.json`。

```sh
python3 scripts/whu-streets.py <OSM目录> [初版campus.json]
```

本次使用初版 WHU 工程 research 目录的 core、side0 至 side4 和关系文件。省略初版 JSON 时从当前包更新，之前为让路移除的模拟树不会自动补回。坐标按东、南为正，原点为东经 114.358°、北纬 30.542°。道路分段沿用原始节点，旧的 `paths` 简化线仍保留供兼容。

- `streets` 每项依次为 OSM 路段号、名称、绘制类型、单幅路宽和米制折线。`crossings` 保存过街点、车道方向角、宽度与路段号。`curbs` 和 `hedges` 在路口、台阶与人行横道处断开。
- `grade.js` 让行走高度与地形三角面一致。`streets.js` 沿网格剖分路面并生成路缘、树池、灯具和路名牌。`grove.js` 生成不同距离的树模型。`trees` 的第五项为 1 时来自单株点，为 2 时沿树列插值，省略时来自原有植被。
- `buildings` 可在第七项保存 OSM 建筑用途、层数、颜色与入口。`district.js` 把入口投影到简化后的外墙。单独建模的地标保留手工设计。

## 维护建筑

- `architecture.js` 负责樱顶建筑群、图书馆、门牌坊和场景组装。`heritage.js` 处理行政楼和老理学院，`venues.js` 处理两座体育馆及万林艺术博物馆，`faculties.js` 处理按原始轮廓分层建模的院系楼。专门建模前请检查该轮廓是否已经在其他模块中绘制。
- `district.js` 按稳定的轮廓编号选择普通楼栋的外观，`materials.js` 生成可重复的窗格、石材、金属分板及反射，`details.js` 提供门廊和檐口组件。照片只作目视参考，补充依据请写入 `SOURCES.md`。
- 修改入口后可在 `forecourts.js` 修正生成树木与入口的重叠。贴近立面检查时可以在 `map.json` 的地标上设置 `walkPitch`。请一起检查环绕、步行和碰撞视图。
- 运行 `npm run previews -- whu --overview` 刷新封面、地标缩略图和总览，再运行 `npm test`。地标编号保持稳定，新增地标采用新编号。
