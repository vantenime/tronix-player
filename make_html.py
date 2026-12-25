import re
music=open('/home/claude/android/app/src/main/assets/index.html').read()
css=music[music.index('<style>')+7:music.index('</style>')]
css+=open('video.css').read()
# every text size follows the Font size setting
def scale(m): return re.sub(r'(?<![\w.(])(\d+(?:\.\d+)?)px',r'calc(\1px*var(--fs))',m.group(0))
css=re.sub(r'(?<![-\w])font(?:-size)?:[^;}]*',scale,css)
html=('<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Tronix Video Player</title><style>'
 +css+'</style></head><body><div class="device" id="dev"><div id="screen"></div><div id="player" hidden></div><div id="sheet"></div><div id="pop"></div><div id="toasts"></div></div>\n<script>\n'+open('video.js').read()+'</script></body></html>')
open('app/src/main/assets/index.html','w').write(html)
