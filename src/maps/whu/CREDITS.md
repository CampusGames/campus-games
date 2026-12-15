# 武汉大学

地图来自用户提供的 WHU 初版。沿用了建筑、地形网格、地表贴图及小地图，适配了统一的光照、树木、碰撞和相机。地标为选取的模型视点。基于场景渲染了地标缩略图。

完整的地理数据、影像参考与署名见 [SOURCES.md](SOURCES.md)。© OpenStreetMap contributors。[campus.json](campus.json) 是 OSM 派生数据库，保留 [ODbL 1.0](https://www.openstreetmap.org/copyright)。在查看器中可通过左下角的来源入口查看资料并下载数据库。地理数据不纳入根目录的代码许可。

## 维护建筑

- `architecture.js` 负责樱顶建筑群、图书馆、门牌坊和场景组装。`heritage.js` 处理行政楼和老理学院，`venues.js` 处理两座体育馆及万林艺术博物馆，`faculties.js` 处理按原始轮廓分层建模的院系楼。专门建模前请检查该轮廓是否已经在其他模块中绘制。
- `district.js` 按稳定的轮廓编号选择普通楼栋的外观，`materials.js` 生成可重复的窗格、石材、金属分板及反射，`details.js` 提供门廊和檐口组件。照片只作目视参考，补充依据请写入 `SOURCES.md`。
- 修改入口后可在 `forecourts.js` 修正生成树木与入口的重叠。贴近立面检查时可以在 `map.json` 的地标上设置 `walkPitch`。请一起检查环绕、步行和碰撞视图。
- 运行 `npm run previews -- whu --overview` 刷新封面、地标缩略图和总览，再运行 `npm test`。地标编号保持稳定，新增地标采用新编号。
