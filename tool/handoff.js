// The release gallery is usable before Dart starts. Flutter's HtmlElementView
// takes ownership of those same nodes after its first frame, without a reload.
const stage = document.createElement('div')
stage.id = 'app-stage'
stage.inert = true
stage.style.cssText = 'position:fixed;inset:0;opacity:0;pointer-events:none'
document.body.append(stage)
const language = document.documentElement.lang
const stopTracking = new AbortController()
const tracking = {capture:true, signal:stopTracking.signal}
const pointers = new Set()
addEventListener('pointerdown', e => pointers.add(e.pointerId), tracking)
for (const type of ['pointerup', 'pointercancel']) {
  addEventListener(type, e => pointers.delete(e.pointerId), tracking)
}
addEventListener('blur', () => pointers.clear(), tracking)

window.mountColony = (host, select) => {
  const page = $('.page')
  const root = host.attachShadow({mode:'open'})
  const surface = document.createElement('div')
  const style = document.createElement('style')
  style.textContent = document.getElementById('gallery-style').textContent.replace(/\bbody\b/g,'.surface')
  surface.className = 'surface'
  root.append(style, surface)
  host.style.cssText = 'display:block;width:100%;height:100%;overflow:auto;touch-action:pan-y;user-select:text'
  host.lang = language
  let frame, index, disposed = false

  function transfer() {
    if (disposed || flutterSelect) return
    if (dialog.open) {
      dialog.addEventListener('close', schedule, {once:true})
      return
    }
    if (!host.isConnected || !host.clientWidth || !host.clientHeight ||
        pointers.size || !getSelection().isCollapsed || index !== current) {
      schedule()
      return
    }
    stopTracking.abort()
    const focus = document.activeElement
    const scroll = window.scrollY
    const innerScroll = page.querySelector('main').scrollTop
    const animations = $('#hero').getAnimations().map(a=>a.currentTime)
    surface.style.cssText = document.body.style.cssText
    surface.append(page, dialog)
    scope = root
    palette = surface
    flutterSelect = select
    document.documentElement.lang = language
    document.documentElement.style.overflow = 'hidden'
    document.body.classList.add('mounted')
    stage.inert = false
    stage.style.opacity = '1'
    stage.style.pointerEvents = 'auto'
    host.scrollTop = scroll
    page.querySelector('main').scrollTop = innerScroll
    if (surface.contains(focus)) focus.focus({preventScroll:true})
    $('#hero').getAnimations().forEach((a,i)=>{
      if (animations[i] != null) a.currentTime = animations[i]
    })
    stage.dataset.ready = 'true'
  }
  function schedule() {
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(transfer)
  }
  return {
    render(next, openSketch) {
      index = next
      if (!flutterSelect) {
        schedule()
        return
      }
      if (index !== current) {
        if (dialog.open) dialog.close()
        renderScene(index)
        // iOS can expose the document canvas while resizing the Flutter view.
        document.body.style.setProperty('--paper',surface.style.getPropertyValue('--paper'))
        host.scrollTop = 0
      }
      if (openSketch && !dialog.open) sketch()
    },
    dispose() {
      disposed = true
      cancelAnimationFrame(frame)
      if (flutterSelect !== select) return
      const scroll = host.scrollTop
      const innerScroll = page.querySelector('main').scrollTop
      flutterSelect = null
      scope = document
      palette = document.body
      palette.style.cssText = surface.style.cssText
      document.body.prepend(page,dialog)
      document.documentElement.style.overflow = ''
      document.body.classList.remove('mounted')
      stage.inert = true
      stage.style.opacity = '0'
      stage.style.pointerEvents = 'none'
      delete stage.dataset.ready
      window.scrollTo(0,scroll)
      page.querySelector('main').scrollTop = innerScroll
    }
  }
}

function startFlutter() {
  const loader = document.createElement('script')
  loader.src = '/embedded-flutter.js'
  loader.fetchPriority = 'low'
  document.head.append(loader)
}
// Keep the engine out of the first image's request queue.
addEventListener('load', () => requestAnimationFrame(()=>requestAnimationFrame(startFlutter)), {once:true})
