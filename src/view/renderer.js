import * as T from 'three'
let renderer
export function getRenderer() {
  const result = requestRenderer()
  if (!result)
    throw new DOMException(
      '此浏览器未提供 WebGL 2。请用 Safari 或开启图形加速的 Chrome 打开。',
      'NotSupportedError',
    )
  return result
}

// An inlined campus module can be evaluated even when the user only wants a preview.
export function requestRenderer() {
  if (renderer) return renderer
  const canvas = document.createElement('canvas')
  const options = { antialias: true, powerPreference: 'high-performance', alpha: false }
  const gl = canvas.getContext('webgl2', options) || canvas.getContext('webgl2')
  if (!gl) return null
  const reversed =
    !!gl.getExtension('EXT_clip_control') &&
    !!gl.getInternalformatParameter(gl.RENDERBUFFER, gl.DEPTH_COMPONENT32F, gl.SAMPLES)?.includes(4)
  renderer = new T.WebGLRenderer({
    ...options,
    canvas,
    context: gl,
    reversedDepthBuffer: reversed,
    logarithmicDepthBuffer: !reversed,
  })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.type = T.PCFSoftShadowMap
  return renderer
}
