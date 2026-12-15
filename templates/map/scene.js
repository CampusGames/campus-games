import { scenery } from '../../view/scenery.js'

// Coordinates are in metres. North is -Z. Set the last argument to true for solid walls.
export function createScene(map) {
  const { box, tree, finish } = scenery(map)
  const brick = 0xb45e40,
    stone = 0xffedcb,
    glass = 0x365c71
  box(0, -0.2, 0, 180, 0.2, 180, 0x91b876)
  box(0, 0, 12, 9, 0.03, 60, 0xe5d5b8)
  box(0, 0, -3, 78, 0.02, 9, 0xe5d5b8)

  function hall(x, z, floors) {
    const height = floors * 4
    box(x, 0, z, 24, height, 12, brick, true)
    box(x, height, z, 25, 0.6, 13, stone)
    for (let floor = 0; floor < floors; floor++) {
      for (let i = -10; i <= 10; i += 4) {
        box(x + i, floor * 4 + 1, z + 6, 2.8, 2.2, 0.12, glass)
      }
    }
  }
  hall(0, -23, 4)
  for (const side of [-1, 1]) {
    hall(side * 29, -18, 2)
    box(side * 6, 0, 28, 1.5, 5, 2, brick, true)
    for (const z of [-11, 5, 13, 21, 34]) tree(side * 9, z)
    for (let x = 16; x <= 48; x += 8) tree(side * x, 5)
  }
  box(0, 5, 28, 16, 1, 3, stone)
  return finish()
}
