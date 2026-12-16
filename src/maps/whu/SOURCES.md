# 武汉大学主校区三维地图 · 资料与许可

## 地理底图

- © OpenStreetMap contributors，开放数据库许可 ODbL 1.0
  https://www.openstreetmap.org/copyright
  https://www.openstreetmap.org/#map=16/30.5391/114.3585
  文理学部、工学部、信息学部的边界分别取自关系 20349098、20349097、7728026。水岸参考东湖关系 20174744，栈桥参考 20291363。由 OSM 派生的 campus.json 同样按 ODbL 1.0 提供。该数据随项目及网页提供，离线单文件已嵌入这份 JSON。
- Mapzen Terrain Tiles，Skadi 格网 N30E114。经降噪后局部修整了平台、山坡、操场和湖岸。
  https://registry.opendata.aws/terrain-tiles/
  https://github.com/tilezen/joerd/blob/master/docs/attribution.md
  Global GMTED2010 and SRTM terrain data courtesy of the U.S. Geological Survey. Global ETOPO1 terrain data, U.S. National Oceanic and Atmospheric Administration.

## 道路与街道外观复核

- 本次从 WHU 初版的 OSM XML 快照重新提取道路、步道、路口、过街点、树木和建筑标签，与原有建筑使用同一局部坐标。© OpenStreetMap contributors，派生数据随 campus.json 按 ODbL 1.0 提供。包含校区周边的连接路段。未将八一路下穿通道作为地面道路。
  https://www.openstreetmap.org/copyright
  https://www.openstreetmap.org/way/103938246
  https://www.openstreetmap.org/way/123838955
- Esri World Imagery 用于目视对照自强大道、教五转盘、珞珈广场的林带和开敞地。影像未打包。
  https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9
- 武汉大学新闻网《多措并举 确保暑假期间校园安全稳定》中的校园道路照片用于观察沥青、标线、分隔绿篱和树干涂白。
  https://news.whu.edu.cn/info/1481/455897.htm
- Wikimedia Commons《樱花大道 20240321》用于观察樱花树分枝、花色和老斋舍前的绿篱。
  https://commons.wikimedia.org/wiki/File:樱花大道_20240321.jpg
- 武汉大学综合事务服务中心《2023年樱花开放期间校园交通管理的通知》提到教五转盘等路口，校方另有道路施工公告。不同年份的路况会有差异。
  https://service.whu.edu.cn/info/1009/3394.htm
  https://www.whu.edu.cn/info/5231/256514.htm
- 参考 SpatiaOS / Wudaokou 的道路横断面与连续视角检查方法。这里的 Three.js 道路、树木与建筑实现由本项目编写。
  https://github.com/SpatiaOS/Wudaokou/blob/main/MAKING_OF.md

车道与步道的走向使用原始折线。路宽大多根据道路类型和分幅估算。过街点采用地图节点，条纹、车道线、箭头、树池、灯杆、路牌、绿篱和路缘的形状与尺寸由程序推定。树列沿已标绘的行道树线插值，其他植被仍含模拟种植。模型未逐栋复测，普通楼栋优先使用已标注的入口、层数和颜色。台阶和桥梁仍有简化。

## 影像与建筑参考

- Esri World Imagery，目视核对校园分布、山林和湖岸。网页未使用卫星图贴图。
  https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9
- 《漫步珞珈地图集》导览图，校内地标与地形关系。
  https://www.sohu.com/picture/399412922
- 武汉大学新闻网《美在珞珈 · 美轮美奂》，老图书馆、老斋舍与周边早期建筑。
  https://news.whu.edu.cn/info/1017/46877.htm
- 武汉大学新闻网《如果在武大遇见你》，理学院穹顶与行政楼屋顶。
  https://news.whu.edu.cn/info/1002/44170.htm
- 无人机消息《航拍武汉大学樱花季》，樱顶、樱花大道、老理学院、行政楼。
  https://www.uavnew.com/post/1477.html
- 飞翔xmfly《航拍最美校园武汉大学完整版》，通过抽帧观察三学部全景、老建筑、万林艺术博物馆和运动场。
  https://www.youtube.com/watch?v=gZKeCBmSOWY
- 潮新闻《武汉大学开放了，其他高校呢？》，参考校门牌坊的比例与题字。
  https://tidenews.com.cn/news.html?id=3444689&source=1
- 新浪新闻《武汉大学万林艺术博物馆志愿服务队招新啦》，参考万林艺术博物馆外形。
  https://k.sina.cn/article_6405774191_17dd05b6f001005vsl.html
- 武汉大学图书馆《分馆介绍》及所附视频，参考工学分馆和信息科学分馆的建筑正面与沿革。
  https://oldwww.lib.whu.edu.cn/webfile/category/Branch_is_introduced/275.html
- Wikimedia Commons，Wuhan University Library，总馆屋顶、门廊及各翼相对高度。
  https://commons.wikimedia.org/wiki/File:Wuhan_University_Library.jpg
- 北京中关村学院 · 大牛房校园漫游，参考游览模式和交互。
  https://liwenyu2002.github.io/zgca-campus-3d/

## 建筑外观复核

公开图片用于辨认建筑体量、色彩、窗型与屋面轮廓。材质由项目代码生成，缩略图取自本地三维场景。网页和离线包不请求这些图片。

- 武汉大学新闻网《樱园老斋舍惊艳亮相》，参考拱券、砖墙与木窗。老图书馆的八角重檐见上文《美在珞珈 · 美轮美奂》。
  https://news.whu.edu.cn/info/1002/46686.htm
- 荆楚网关于武大老图书馆的报道，以及侧面摄影。参考塔顶、门廊和檐口。
  https://www.cnhubei.com/news/xw/kj/201209/t2260873.shtml
  https://commons.wikimedia.org/wiki/File:武汉大学老图书馆侧面.jpg
- 武汉大学新闻网《美在珞珈 · 知识殿堂》，对照新图书馆和教学建筑群。
  https://news.whu.edu.cn/info/1017/46914.htm
- 武汉文明网《武汉大学万林艺术博物馆》，参考悬挑体量、金属分板和玻璃底层。
  https://hbwh.wenming.cn/zt2025/wcnrxwhdcs/whys/202509/t20250924_9034715.html
- 浙江双林古建园林工程有限公司《武汉大学宋卿体育馆》，参考山墙、弧窗及分层瓦檐。
  https://www.zjslin.com/?page_id=920
- 凤凰网湖北及威卢克斯项目照片，参考卓尔体育馆的三层挑檐、深色百叶、屋脊采光带。
  https://hb.ifeng.com/a/20180828/6840634_0.shtml
  https://www.velux.com.cn/content/details94_30913.html
- 信息学部图书馆工程照片，参考浅色外框、中间玻璃幕墙及两侧竖向构件。
  https://www.toshiba-airconditioning.com.cn/dongzhi/case/detail?case_id=6037430bc88945053a65d6b2
- 荆楚网《雷军科技楼竣工揭幕》，参考高低楼翼和中庭。计算机学院网站照片用于对照蓝灰色屋顶、入口及纵向窗列。
  https://news.cnhubei.com/content/2023-06/22/content_16045169.html
  https://cs.whu.edu.cn/index.htm
- Wikimedia Commons 法学院与外国语言文学学院建筑群航拍，参考连廊、院落、屋面和塔楼。
  https://commons.wikimedia.org/wiki/File:Wuhan_University_law_and_foreign_language_departments.jpg

部分正面与侧面的图像来自不同年份。不可见的背立面、庭院、门牌字形、楼层、空调和屋面设备包含推测。普通楼栋按轮廓、名称及用途选用可复现的材质模板，颜色与入口位置不代表已逐栋核实。模型以外观漫游为主，不包含真实室内空间。

本项目为非官方交互示意模型。公开影像、图文和视频仅作观察参考，未分发原素材。除有数据的建筑外，楼高、材质和细节均含估算。部分相邻轮廓在建模时合并。地形、树木、日照、步行碰撞和道路通行情况不具备测绘或导航精度。周围街区仅作环境衬景。
