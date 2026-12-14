"""Generate Flutter's DOM surface from the same trusted, local template as the static edition."""
import json


def platform_view(html):
    css = html.split('<style>')[1].split('</style>')[0].replace('body', '.surface')
    css = css.replace('url(crew.webp)', 'url(assets/assets/crew.webp)')
    markup = html[html.index('<div class="page">'):html.index('<script>')]
    markup = markup.replace(' onclick="show(0)"', '')
    script = html.split('<script>')[1].split('function route()')[0]
    script = script.replace('document.querySelector', 'root.querySelector')
    script = script.replace('document.body.style', 'surface.style')
    script = script.replace('function show(i){', 'function render(i){')
    script = script.replace("if(location.hash!=='#'+slugs[current]) location.hash=slugs[current];", '')
    script = script.replace('onkeydown=e=>', 'const keydown=e=>')
    assert 'function render(i)' in script and 'location.hash' not in script
    content = '<style>' + css + '</style><div class="surface">' + markup + '</div>'
    return """// Generated from design/reference.html by tool/stage.py
window.mountColony = function(host, show) {
  Object.assign(host.style, {display:'block',width:'100%',height:'100%',overflow:'auto',
    touchAction:'pan-y', userSelect:'text'})
  const root = host.attachShadow({mode:'open'})
  root.innerHTML = """ + json.dumps(content, ensure_ascii=False) + """
  const surface = root.querySelector('.surface')
""" + script + """
  $('.logo').onclick = () => show(0)
  window.addEventListener('keydown', keydown)
  return {
    render(index, openSketch) {
      if (dialog.open) dialog.close()
      render(index)
      host.scrollTop = 0
      if (openSketch) requestAnimationFrame(() => { if(host.isConnected) sketch() })
    },
    dispose() { window.removeEventListener('keydown', keydown) }
  }
}
"""
