"""Builds pictures.js: one drawing for every emoji the site uses, in the same comic style as the word puzzles.

  python3 tools/pictures/build.py            # writes pictures.js
  python3 tools/pictures/build.py sheet.html # and a page that shows every drawing

The drawings are in set-*.txt. One line is one picture:  emoji | name | shapes
Shapes are split by ';' in a 100 by 100 box. Capital letters have an ink outline, small letters have none:
  P color path    p color path         a closed shape
  L color width path                   a line with round ends
  C color x y r   c color x y r        a circle
  E color x y rx ry [turn]   e ...     an oval
  R color x y w h [round]    r ...     a box
  U emoji x y size [turn]              another picture, centered at x y. size 1 is full size
A line that starts with ~ is a plain one-color sign (arrows, check marks). It takes the color of the words around it.
Pictures that the word puzzles already have are taken from index.html, so they stay the same everywhere."""
import re,json,sys,pathlib
H=pathlib.Path(__file__).parent;R=H.parent.parent
INK='#1d1d1d'
COL=dict(R='#E63946',O='#FF8C42',Y='#FFD93D',G='#3FB56B',g='#2C8A4E',B='#2F80ED',L='#5CC8FF',V='#7C5CFF',K='#1d1d1d',W='#fff',S='#8A96A3',s='#CBD3DC',N='#8B5A2B',n='#5E3A1C',T='#D9A15B',M='#FF8FB8',F='#F6C9A0',f='#DE9F72',D='#3A4256',E='#EEF1F6',A='#FFE9B0',C='#CDEFFF',b='#1F4E9E',r='#B0252F',y='#F2A81D',l='#A9DD7F',t='#14B8C4',o='#B7A48C',m='#7B5EA7')
c=lambda k:COL.get(k,k if k=='none' else '#'+k)
norm=lambda x:x.replace('\ufe0f','')
def shapes(txt,pics,w=3.5):
    out=[]
    for q in txt.split(';'):
        q=q.strip()
        if not q:continue
        k,*v=q.split(None,1);v=v[0] if v else '';up=k.isupper();k=k.lower();st=f' stroke="{INK}" stroke-width="{w}" stroke-linejoin="round"' if up else ''
        if k=='l':
            col,wd,d=v.split(None,2);out.append(f'<path d="{d}" fill="none" stroke="{c(col)}" stroke-width="{wd}" stroke-linecap="round" stroke-linejoin="round"/>');continue
        if k=='u':
            a=v.split();x,y,s=map(float,a[1:4]);t=f' rotate({a[4]})' if len(a)>4 else '';out.append(f'<g transform="translate({x:g} {y:g}){t} scale({s:g}) translate(-50 -50)">{pics[norm(a[0])]}</g>');continue
        a=v.split(None,1);f=c(a[0]);a=a[1]
        if k=='p':out.append(f'<path d="{a}" fill="{f}"{st}/>');continue
        n=a.split()
        if k=='c':out.append(f'<circle cx="{n[0]}" cy="{n[1]}" r="{n[2]}" fill="{f}"{st}/>')
        elif k=='e':out.append(f'<ellipse cx="{n[0]}" cy="{n[1]}" rx="{n[2]}" ry="{n[3]}" fill="{f}"{st}'+(f' transform="rotate({n[4]} {n[0]} {n[1]})"' if len(n)>4 else '')+'/>')
        elif k=='r':out.append(f'<rect x="{n[0]}" y="{n[1]}" width="{n[2]}" height="{n[3]}" rx="{n[4] if len(n)>4 else 0}" fill="{f}"{st}/>')
        else:raise SystemExit(f'What is {q}?')
    return ''.join(out)
def load():
    s=(R/'index.html').read_text();old={norm(k):v for k,v in json.loads(re.search(r'const ART=(\{.*?\});?\n',s).group(1)).items()}
    pics=dict(old);new={};names={};mono=set()
    for f in sorted(H.glob('set-*.txt')):
        for i,l in enumerate(f.read_text().splitlines()):
            if not l.strip() or l.startswith('#'):continue
            m=l.startswith('~');e,nm,t=[x.strip() for x in l.lstrip('~').split('|',2)];e=norm(e)
            if e in new:raise SystemExit(f'{e} is drawn twice')
            try:pics[e]=new[e]=shapes(t,pics)
            except Exception as x:raise SystemExit(f'{f.name}:{i+1} {e} {x!r}')
            names[e]=nm
            if m:mono.add(e)
    return old,new,names,mono,pics
if __name__=='__main__':
    old,new,names,mono,pics=load()
    if len(sys.argv)>1:
        n=int(sys.argv[3]) if len(sys.argv)>3 else 0;ks=list(new)[n:n+int(sys.argv[2]) if len(sys.argv)>2 else None]
        pathlib.Path(sys.argv[1]).write_text('<meta charset=utf-8><body style="margin:6px;background:#fff;font:11px sans-serif;display:grid;grid-template-columns:repeat(14,88px);gap:4px">'+''.join(f'<div style="text-align:center"><svg width=68 height=68 viewBox="0 0 100 100">{new[k]}</svg><svg width=20 height=20 viewBox="0 0 100 100">{new[k]}</svg><br>{names[k]}</div>' for k in ks))
    given={norm(k):v for k,v in json.loads(re.search(r'const ARTNAME=(\{.*?\});?\n',(R/'index.html').read_text()).group(1)).items()}
    out=R/'pictures.js'
    tpl=(H/'swap.js').read_text() if (H/'swap.js').exists() else ''
    use=set(json.loads((H/'use.json').read_text())) if (H/'use.json').exists() else set()
    P={**{k:v for k,v in old.items() if k in use},**new}
    if tpl:out.write_text(tpl.replace('/*PICTURES*/',json.dumps(P,ensure_ascii=False,separators=(',',':'))).replace('/*NAMES*/',json.dumps({**{k:v for k,v in given.items() if k in P},**names},ensure_ascii=False,separators=(',',':'))).replace('/*SIGNS*/',json.dumps(sorted(mono),ensure_ascii=False,separators=(',',':'))));print(len(P),'pictures',out.stat().st_size//1024,'KB')
