"""Joins the styles and scripts into the single page the app loads."""
import pathlib, re, sys

web = pathlib.Path(__file__).parent
css = "".join((web / "css" / f).read_text() for f in ["tokens.css", "base.css", "components.css", "video.css", "motion.css"])
# every text size follows the Text size setting
def scale(m): return re.sub(r'(?<![\w.(])(\d+(?:\.\d+)?)px', r'calc(\1px*var(--fs))', m.group(0))
css = re.sub(r'(?<![-\w])font(?:-size)?:[^;}]*', scale, css)
js = "".join(f.read_text() for f in sorted((web / "js").glob("*.js")))
html = f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover">
<title>BUTR Video Player</title>
<style>
{css}</style></head><body>
<div id="dev">
<div id="sky"><i></i><i></i><i></i></div>
<div id="app"><div id="screen"></div><div id="dock"></div></div>
<div id="demoframe" hidden></div><div id="player" hidden></div>
<div id="sheet"></div><div id="pop"></div><div id="toast" role="status" hidden></div>
</div>
<script>
(()=>{{
{js}}})();
</script>
</body></html>
"""
out = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else web.parent / "app/src/main/assets/index.html"
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(html)
print(out, len(html))
