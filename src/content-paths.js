// Normalize Vite's absolute keys from the pinned cache to the same paths as local works.
export function contentPaths(files) {
  const result = {}
  for (const [path, entry] of Object.entries(files)) {
    const key = path.replace(/^.*\/(maps|modes)\//, './$1/')
    if (Object.hasOwn(result, key)) throw Error('作品路径冲突 ' + key)
    result[key] = entry
  }
  return result
}
