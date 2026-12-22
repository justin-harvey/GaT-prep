"""Rebuilds characters/models/*.js from the .glb files next to them."""
import base64, pathlib
models = pathlib.Path(__file__).resolve().parents[2] / 'characters' / 'models'
for glb in sorted(models.glob('*.glb')):
    text = base64.b64encode(glb.read_bytes()).decode()
    glb.with_suffix('.js').write_text(
        f'// {glb.name} as text, so pages opened from a folder (file://) can load it. Rebuild: python3 tools/characters/pack.py\n'
        f'(window.BRAIN_MODELS=window.BRAIN_MODELS||{{}})["{glb.stem}"]="{text}";\n')
    print(glb.stem, glb.stat().st_size)
