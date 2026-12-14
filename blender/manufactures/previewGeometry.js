// Static Manufactures-light.glb. Keep the site anchor, its sources and the
// original PBR materials. All drawables use coordinates relative to that anchor.
import { BufferAttribute, BufferGeometry, DoubleSide, InstancedMesh, Matrix3, Matrix4, Mesh, Vector3 } from 'three'

// Match finishes.py, administration/finish.py and exhibits.py. Daylight values
// are read from the GLB, including KHR_materials_emissive_strength.
const dusk = new Map([
  ['1893 · Lamp', [0xffbe73, 12]],
  ['1893 · Opal', [0xffbe73, 1.35]],
  ['1893 · Window', [0xffbe73, 1.74]],
  ['1893 · Skylight', [0xffbe73, 0.055]],
  ['1893 · Glass', [0xffca7b, 0.3]],
  ['Exposition · Lantern', [null, 8]],
  ['Exposition · Bulb', [null, 8]]
])

function lighting(materials) {
  const lights = []
  for (const mat of materials) {
    if (mat.transparent) {
      mat.side = DoubleSide
      mat.forceSinglePass = true
      mat.depthWrite = false
    }
    const setting = dusk.get(mat.name)
    if (setting) {
      const [tint, strength] = setting
      const day = mat.emissive.clone()
      const night = tint === null ? day : day.clone().setHex(tint)
      lights.push({mat, day, night, original: mat.emissiveIntensity, strength})
    }
  }
  return function setNight(enabled) {
    for (const {mat, day, night, original, strength} of lights) {
      mat.emissive.copy(enabled ? night : day)
      mat.emissiveIntensity = enabled ? strength : original
    }
  }
}

function instances(material, geometry, parts) {
  const batch = new InstancedMesh(geometry, material, parts.length)
  for (let i = 0; i < parts.length; i++) batch.setMatrixAt(i, parts[i].matrix)
  batch.computeBoundingSphere()
  return batch
}

// The export consists of indexed triangles with normals, optional RGB paint
// and a single UV set. Allocate each final array once instead of cloning every
// transformed primitive. Untextured faces don't need the exporter's blank UVs.
function merge(material, parts, count) {
  const geometry = new BufferGeometry()
  function attribute(key, size) {
    const a = new BufferAttribute(new Float32Array(count * size), size)
    geometry.setAttribute(key, a)
    return a
  }
  const position = attribute('position', 3)
  const normal = attribute('normal', 3)
  const uv = material.map && attribute('uv', 2)
  const color = material.vertexColors && attribute('color', 3)
  const Index = count < 65536 ? Uint16Array : Uint32Array
  const index = new Index(parts.reduce((n, p) => n + p.geometry.index.count, 0))
  const vector = new Vector3()
  const normalMatrix = new Matrix3()
  let base = 0, cursor = 0
  for (const {geometry: source, matrix} of parts) {
    const a = source.attributes
    normalMatrix.getNormalMatrix(matrix)
    for (let i = 0; i < a.position.count; i++) {
      vector.fromBufferAttribute(a.position, i).applyMatrix4(matrix).toArray(position.array, 3 * (base + i))
      vector.fromBufferAttribute(a.normal, i).applyNormalMatrix(normalMatrix).toArray(normal.array, 3 * (base + i))
    }
    if (uv) uv.array.set(a.uv.array, base * 2)
    if (color) color.array.set(a.color.array, base * 3)
    for (const i of source.index.array) index[cursor++] = base + i
    base += a.position.count
  }
  geometry.setIndex(new BufferAttribute(index, 1))
  geometry.computeBoundingSphere()
  return new Mesh(geometry, material)
}

function staticBatches(root, material, parts) {
  // Nearby primitives share frustum bounds. Keep the translucent panes in
  // separate sectors so Three can sort them as the camera moves down the nave.
  const center = new Vector3()
  for (const p of parts) {
    center.copy(p.geometry.boundingSphere.center).applyMatrix4(p.matrix)
    p.sector = 100 * Math.floor(center.z / 90) + Math.floor(center.x / 90)
  }
  parts.sort((a, b) => a.sector - b.sector)
  let group = [], count = 0
  function flush() {
    if (!group.length) return
    root.add(merge(material, group, count))
    group = []
    count = 0
  }
  for (const p of parts) {
    const size = p.geometry.attributes.position.count
    if (count + size > 24000 || (material.transparent && group[0]?.sector !== p.sector)) flush()
    group.push(p)
    count += size
  }
  flush()
}

export function prepare(scene) {
  const root = scene.children.find(obj => obj.userData.id === 'coh.Manufactures') ?? scene
  root.updateWorldMatrix(true, true)
  const inverse = root.matrixWorld.clone().invert()
  const materials = new Map()
  root.traverse(obj => {
    if (!obj.isMesh) return
    const {material, geometry} = obj
    if (!materials.has(material)) materials.set(material, new Map())
    const shapes = materials.get(material)
    if (!shapes.has(geometry)) shapes.set(geometry, [])
    if (!geometry.boundingSphere) geometry.computeBoundingSphere()
    const matrix = new Matrix4().multiplyMatrices(inverse, obj.matrixWorld)
    shapes.get(geometry).push({geometry, matrix})
  })
  root.clear()
  for (const [material, shapes] of materials) {
    const parts = []
    for (const [geometry, copies] of shapes) {
      // Each instance group costs a draw. Reserve those calls for significant
      // savings in vertex storage and merge small repeated trims by finish.
      const saved = geometry.attributes.position.count * (copies.length - 1)
      if (!material.transparent && saved >= 2500) root.add(instances(material, geometry, copies))
      else parts.push(...copies)
    }
    staticBatches(root, material, parts)
  }
  root.updateWorldMatrix(true, true)
  return lighting(materials.keys())
}
