# <img src="src/assets/campus-games.svg" width="40" align="middle" alt="" /> Campus Games

[**Play online**](https://campusgames.github.io/campus-games/) · [简体中文](README.md) · [Map format](docs/maps.md) · [Independent maps and modes (中文)](docs/creators.md) · [Contributing](CONTRIBUTING.md) · [Credits and licenses](NOTICE.md)

Explore a 3D campus in your browser, mark a building that needs a correction, join a 4v4 team match, face 11 AI opponents in solo play, or race five drivers over three laps in Campus Kart. The game runs locally without an account. The interface is in Chinese. The 3D view requires WebGL 2.

![A view of the historic campus at Wuhan University](https://raw.githubusercontent.com/CampusGames/map-whu/v1.0.0/src/maps/whu/preview.webp)

## Run locally

Install Git and Node.js 22.13 or later. Then run these commands.

```sh
git clone https://github.com/CampusGames/campus-games.git
cd campus-games
npm ci
npm start
```

Keep the terminal open. Visit the [lobby](http://127.0.0.1:4188/), [explore Wuhan University](http://127.0.0.1:4188/#whu), or [start a match](http://127.0.0.1:4188/#royale/whu). These links point to your local server.

The first start downloads and verifies the maps, [Battle Royale](https://github.com/CampusGames/mode-royale), [Pulse Arena](https://github.com/CampusGames/mode-pulse) and [Campus Kart](https://github.com/CampusGames/mode-kart) selected by [official.ref](official.ref). Later runs can reuse the cache in `.local/official/` offline. Send fixes to [map-whu](https://github.com/CampusGames/map-whu), [map-zgca](https://github.com/CampusGames/map-zgca) or the mode repository. Explore [Wuhan University](https://campusgames.github.io/campus-games/#whu) with 34 landmarks or [Beijing Zhongguancun Academy](https://campusgames.github.io/campus-games/#zgca) with 32, including the [D5 atrium](https://campusgames.github.io/campus-games/#zgca/d5hall), [D3 auditorium](https://campusgames.github.io/campus-games/#zgca/d3hall) and the [C2 student apartments](https://campusgames.github.io/campus-games/#zgca/c2). The academy model and images are included with permission from the original author. See the [map credits](https://github.com/CampusGames/map-zgca/blob/v1.2.1/src/maps/zgca/CREDITS.md) for attribution and licensing details.

## Play

| Mode | Controls |
| --- | --- |
| Campus Explorer · 校园漫游 | Press 1 to orbit, 2 to walk or 3 to fly. Use WASD to move, Shift to speed up and Space to jump. In orbit or flight, press E to rise or Q to descend. Tap the arrows on the right for small adjustments or hold them to keep moving. |
| Survey a map | Click a landmark name in the scene or the list to jump there. Press / to search, M for the map, L for view settings (查看) or N to suggest a change (修改). |
| Campus Kart · 卡丁竞速 | Choose [Wuhan University](https://campusgames.github.io/campus-games/#play/kart/whu) or [Beijing Zhongguancun Academy](https://campusgames.github.io/campus-games/#play/kart/zgca). Drive with WASD. Hold Shift while steering, then release when sparks appear. Press Space for nitro. Touch controls accelerate automatically. |
| Pulse Arena · 脉冲枪战 | Move with WASD, jump with Space, sprint with Shift and crouch with C. Use the mouse to look, left click or J to fire, right click or F to aim, R to reload and 1 / 2 to switch. Use 3 / 4 / 5 for throwable items, B to change equipment, P to pause and adjust look and zoom sensitivity, L to retry pointer lock and M to toggle sound. On touch screens use the left stick and drag on the right to look. |
| Battle Royale · 光圈对决 | Stay inside the shrinking circle. Move with WASD, look with the mouse, fire with left click or J, and recharge with R. Press Esc or P to pause. |

**Pulse Arena** pairs you with three computer teammates against four computer opponents. Try the [Wuhan University](https://campusgames.github.io/campus-games/#play/pulse/whu) and [Beijing Zhongguancun Academy](https://campusgames.github.io/campus-games/#play/pulse/zgca) arenas. The first team to 20 points wins. A four-minute time limit settles the match on points and allows a draw. Choose from 20 fictional models in five classes. The game tracks head, torso, arm and leg hits, with separate durability for helmets and vests. Equipment replenishes on respawn.

## Contribute map references

In Campus Explorer, choose **修改**, pick a point on the model or minimap, and describe what should change. A text suggestion is enough. You can add a floor or building name and attach up to 10 photos, videos or PDF plans (100 MB total). Only share material you have permission to provide. Remove sensitive details and location metadata first.

`npm start` includes a [local inbox](http://127.0.0.1:4188/admin/) with a temporary admin key printed in the terminal. Public sites can connect a separate private upload service. Offline and unconfigured builds export a ZIP for private handoff. Maintainers can open **查看位置** in the inbox to revisit the selected point and camera view. They review suggestions and publish accepted changes for all players. Old browser drafts no longer override the published map. See the [deployment guide in Chinese](docs/submissions.md).

## Make a campus

After installing dependencies, create a map using an ID of your choice. IDs start with a lowercase letter and may contain lowercase letters, digits and hyphens, up to 48 characters.

```sh
npm run create:map -- my-campus
npm run dev
```

Append `#my-campus` to the development URL to explore the fictional example campus. Try `#royale/my-campus` to test Battle Royale. The generator preserves existing directories.

1. Edit the name, bounds, camera and landmarks in `src/maps/my-campus/map.json`. Keep the ID equal to the directory name. The [schema](docs/map.schema.json) defines the fields. Coordinates use metres with east along +X, up along +Y and south along +Z.
2. Edit `scene.js` to move the buildings, or remove it and add a self-contained `model.glb` for a flat campus. If both exist, the game loads `scene.js`.
3. Replace the sample credits in `CREDITS.md` and the short attribution in `map.json`. Document sources, redistribution permissions and known inaccuracies.
4. Regenerate the images, including a top-down view, and validate the map.

```sh
npx playwright install chromium
npm run previews -- my-campus --overview
npm run check:maps
```

Publish each campus in its own repository, then [propose a map](https://github.com/CampusGames/campus-games/issues/new?template=new-map.md) with the repository URL, a specific revision, licensing details and a way to test it. Integration is reviewed manually. For new game modes, describe the objective, end conditions and map requirements in an issue.

## Test and distribute

```sh
npm test
npm run build
npx playwright install chromium
npm run playtest
npm run offline
npm run playtest -- --offline
```

`npm run build` creates the public site in `dist/`, including a portable `dist/campus-games.html`. Use `npm run preview` to check the site locally. The separate `npm run offline` command creates a root-level `campus-games.html` that includes any locally imported maps. Keep that file private.

## Licensing

Original project code uses the [MIT License](LICENSE). See the [source notes](NOTICE.md) and each campus's credits for asset licenses. The [Wuhan University dataset](https://github.com/CampusGames/map-whu/blob/v1.0.0/src/maps/whu/campus.json) derives from © OpenStreetMap contributors and is distributed under [ODbL 1.0](https://www.openstreetmap.org/copyright). These unofficial models contain estimates. Do not rely on them for navigation or measurement.
