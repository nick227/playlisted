import { beforeEach, describe, expect, it, vi } from 'vitest'

const { real } = vi.hoisted(() => {
  const real = Object.assign(new EventTarget(), {
    state: { active: false, canEnter: false, fxEnabled: true, mode: null, presetId: null, mediaSrc: null, artworkUrl: null },
    registerPlaybackSource: vi.fn(),
    setClipDuration: vi.fn(),
    setTrackContext: vi.fn(),
    setArtwork: vi.fn(),
    setAutoRotation: vi.fn(),
    setFxEnabled: vi.fn(),
    setCanEnter: vi.fn(),
    onPlaybackSegmentChanged: vi.fn(),
    enterBackground: vi.fn(),
  })
  return { real }
})

vi.mock('../controller/TheatreController', () => ({ default: real }))

describe('enabled theatre lazy loading', () => {
  beforeEach(() => {
    vi.resetModules()
    vi.clearAllMocks()
  })

  it('loads on playback readiness and replays the buffered source and layout-independent track settings', async () => {
    const { default: controller } = await import('../controller/lazyController')
    const source = {} as HTMLMediaElement
    const meta = { recordingId: 'song-one', artworkUrl: '/cover.jpg' }
    controller.registerPlaybackSource(source, meta)
    controller.setClipDuration(120000)
    controller.setAutoRotation(true)
    expect(real.registerPlaybackSource).not.toHaveBeenCalled()
    controller.setCanEnter(true)
    await vi.waitFor(() => expect(real.setCanEnter).toHaveBeenCalledWith(true))
    expect(real.registerPlaybackSource).toHaveBeenCalledWith(source, meta)
    expect(real.setClipDuration).toHaveBeenCalledWith(120000)
    expect(real.setAutoRotation).toHaveBeenCalledWith(true)
  })

  it('restores track context and segment rotation without requiring a manual theatre entry', async () => {
    const { default: controller } = await import('../controller/lazyController')
    controller.setTrackContext({ trackId: 'song-two', segmentId: 'song-two' })
    await vi.waitFor(() => expect(real.setTrackContext).toHaveBeenCalledWith({ trackId: 'song-two', segmentId: 'song-two' }))
    await controller.onPlaybackSegmentChanged()
    expect(real.onPlaybackSegmentChanged).toHaveBeenCalledOnce()
  })

  it('forwards runtime events after restoring background theatre', async () => {
    const { default: controller } = await import('../controller/lazyController')
    const onChange = vi.fn()
    controller.addEventListener('change', onChange)
    await controller.enterBackground()
    expect(real.enterBackground).toHaveBeenCalledOnce()
    real.dispatchEvent(new Event('change'))
    expect(onChange).toHaveBeenCalledOnce()
  })

  it('awaits scene shutdown before a caller can re-enable theatre', async () => {
    const { default: controller } = await import('../controller/lazyController')
    await controller.enterBackground()
    let finish!: () => void
    real.setFxEnabled.mockImplementationOnce(() => new Promise<void>(resolve => { finish = resolve }))
    let settled = false
    const shutdown = controller.setFxEnabled(false).then(() => { settled = true })
    await Promise.resolve()
    expect(settled).toBe(false)
    finish()
    await shutdown
    expect(settled).toBe(true)
  })

})
