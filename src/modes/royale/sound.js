const tones = {
  pulse: [730, 240, 0.08],
  hit: [1080, 1450, 0.09],
  score: [660, 1680, 0.25],
  collect: [540, 1200, 0.24],
  charge: [240, 760, 0.26],
  hurt: [150, 70, 0.16],
  win: [530, 1750, 0.7],
  lose: [400, 72, 0.65],
}
export function sounds() {
  let ctx,
    muted = false
  function unlock() {
    if (!window.AudioContext || muted) return
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') ctx.resume().catch(() => {})
  }
  function play(id) {
    if (!ctx || muted || !tones[id]) return
    const [lo, hi, sec] = tones[id]
    const wave = ctx.createOscillator(),
      vol = ctx.createGain(),
      at = ctx.currentTime
    wave.type = 'sine'
    wave.frequency.setValueAtTime(lo, at)
    wave.frequency.exponentialRampToValueAtTime(hi, at + sec)
    vol.gain.setValueAtTime(0.05, at)
    vol.gain.exponentialRampToValueAtTime(0.0001, at + sec)
    wave.connect(vol).connect(ctx.destination)
    wave.start(at)
    wave.stop(at + sec)
  }
  return {
    unlock,
    play,
    toggle() {
      muted = !muted
      unlock()
      return muted
    },
    dispose() {
      ctx?.close()
    },
  }
}
