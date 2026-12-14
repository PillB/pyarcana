#!/usr/bin/env python3
"""Build the standalone options atlas: section → block → anchor paragraph → current + 3 options."""
import base64, glob, html, io, json, os, sys, collections
from PIL import Image

W = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
inv = json.load(open(f'{W}/inventory-s01-s15.json'))[:15]
theme = open(f'{W}/tools/theme.css').read()
viz = [json.load(open(f)) for f in sorted(glob.glob(f'{W}/options/*.json'))]
redteam = [f for p in sorted(glob.glob(f'{W}/redteam/findings-*.json')) for f in json.load(open(p))]
fixlog = json.load(open(f'{W}/redteam/fix-log.json'))
E = html.escape

order = {s['id']: i for i, s in enumerate(inv)}
viz.sort(key=lambda v: (order[v['section_hash']], v['block_index'], v['anchor'].get('paragraph_index') or 0))

# ---- integrity checks (fail loudly) ----
errors = []
for v in viz:
    sec = inv[order[v['section_hash']]]
    b = sec['theory'][v['block_index']]
    pi = v['anchor'].get('paragraph_index')
    if not isinstance(pi, int) or pi < 0 or pi >= len(b['paragraphs']):
        errors.append(f"{v['id']}: anchor paragraph_index {pi} outside block '{b['heading']}' ({len(b['paragraphs'])} paragraphs)")
        continue
    q = v['anchor']['quote'].strip().rstrip('…').strip()[:60]
    norm = lambda s: s.replace('*', '').replace('`', '')
    if norm(q)[:40] not in norm(b['paragraphs'][pi]):
        errors.append(f"{v['id']}: anchor quote not found verbatim in paragraph {pi} of '{b['heading']}'\n   quote: {q!r}\n   para : {b['paragraphs'][pi][:90]!r}")
if errors:
    print('FAIL atlas integrity:\n' + '\n'.join(errors)); sys.exit(1)

def md(t):
    """Escape, then render the two markdown marks the lessons use: **bold** and `code`."""
    t = E(t)
    t = re.sub(r'`([^`]+)`', r'<code>\1</code>', t)
    return re.sub(r'\*\*([^*]+)\*\*', r'<b>\1</b>', t)

def png_data(fid):
    p = f'{W}/current/{fid}.webp'
    if not os.path.exists(p):
        return None
    im = Image.open(p).convert('RGB')
    im.thumbnail((1100, 2000))
    buf = io.BytesIO(); im.save(buf, 'WEBP', quality=82)
    return 'data:image/webp;base64,' + base64.b64encode(buf.getvalue()).decode()

import re, itertools
_seq = itertools.count()
def scope_ids(svg):
    """Give every id in one rendering a unique prefix and rewrite its references.
    Two renderings sharing an id resolve url(#id) to the first one in the page; if that copy sits in a
    hidden stepper frame (display:none) Chrome draws no arrowhead at all."""
    n = next(_seq); ids = re.findall(r'\bid="([^"]+)"', svg)
    for i in sorted(set(ids), key=len, reverse=True):
        new = f"r{n}-{i}"
        svg = re.sub(r'\bid="%s"' % re.escape(i), f'id="{new}"', svg)
        svg = re.sub(r'url\(#%s\)' % re.escape(i), f'url(#{new})', svg)
        svg = re.sub(r'href="#%s"' % re.escape(i), f'href="#{new}"', svg)
    return svg

FMT = {'annotated-map': 'Mapa anotado', 'stepper': 'Paso a paso', 'contrast': 'Contraste causal',
       'predict-reveal': 'Predice y comprueba', 'trace': 'Traza de ejecución', 'analogy': 'Analogía',
       'interface-schematic': 'Esquema de interfaz', 'decision-table': 'Tabla de decisión', 'flow': 'Diagrama de flujo'}
SC = [('correctness', 'Exactitud'), ('novice_comprehension', 'Comprensión'), ('cognitive_load', 'Carga baja'),
      ('accessibility', 'Accesibilidad'), ('mobile', 'Móvil'), ('maintenance', 'Mantenimiento')]

def option_html(v, o):
    rec = o['key'] == v['recommended']
    if o.get('svg'):
        render = f'<div class="render">{scope_ids(o["svg"])}</div>'
    else:
        n = len(o['steps'])
        frames = ''.join(
            f'<div class="frame" data-i="{i}"{"" if i == 0 else " hidden"}>{scope_ids(s["svg"])}<p class="steptext">{E(s["text"])}</p></div>'
            for i, s in enumerate(o['steps']))
        render = (f'<div class="stepper" data-n="{n}"><div class="stepbar"><button type="button" class="prev" aria-label="Paso anterior">◀</button>'
                  f'<span class="count" aria-live="polite">Paso 1 de {n}</span><button type="button" class="next" aria-label="Paso siguiente">▶</button>'
                  f'<button type="button" class="all">Ver todos</button></div>{frames}</div>')
    scores = ''.join(f'<tr><th>{lbl}</th><td>{"●" * o["scores"][k]}{"○" * (3 - o["scores"][k])}</td></tr>' for k, lbl in SC)
    ver = ''.join(f'<li><code>{E(str(x))}</code></li>' for x in (o.get('verification') or []))
    return f'''<article class="opt{' rec' if rec else ''}" data-key="{o['key']}">
<header><span class="okey">{o['key']}</span> <b>{E(o['name'])}</b> <span class="fmt">{E(FMT.get(o['format'], o['format']))}</span>{' <span class="badge">✓ recomendada</span>' if rec else ''}</header>
{render}
<p class="cap">{E(o['caption'])}</p>
<details><summary>Texto alternativo (lector de pantalla)</summary><p>{E(o['alt'])}</p></details>
<details><summary>Por qué este formato · objeción experta</summary><p><b>Razón:</b> {E(o['rationale'])}</p><p><b>Objeción más fuerte:</b> {E(o['expert_objection'])}</p><p><b>Mitigación:</b> {E(o['mitigation'])}</p></details>
<details><summary>Rúbrica (juicio experto 1–3)</summary><table class="sc">{scores}</table></details>
<details><summary>Verificación ({len(o.get('verification') or [])})</summary><ul class="ver">{ver}</ul></details>
</article>'''

def slot_html(v):
    sec = inv[order[v['section_hash']]]; b = sec['theory'][v['block_index']]; pi = v['anchor']['paragraph_index']
    num = v['section']
    paras = ''.join(f'<p class="para{" anchor" if i == pi else ""}"><span class="pn">¶{i + 1}</span> {md(p)}</p>' for i, p in enumerate(b['paragraphs']))
    cur = ''
    if v.get('kind') == 'existing':
        img = png_data(v['id'])
        crit = ''.join(f'<li>{E(c)}</li>' for c in (v.get('current_critique') or []) if c)
        cur = (f'<div class="current"><h4>Figura actual en el curso <code>{E(v["id"])}</code></h4>'
               + (f'<img src="{img}" alt="Captura de la figura actual {E(v["id"])} tal como se ve hoy" loading="lazy">' if img else '<p>(sin captura)</p>')
               + (f'<h5>Crítica</h5><ul>{crit}</ul>' if crit else '') + '</div>')
    tf = ''.join(f'<li>{E(t)}</li>' for t in (v.get('text_findings') or []))
    rf = ''.join(f'<li>{E(t if isinstance(t, str) else " · ".join(str(x) for x in t.values()))}</li>' for t in (v.get('redteam_fixes') or []))
    opts = ''.join(option_html(v, o) for o in v['options'])
    kind = 'Rediseño de figura existente' if v.get('kind') == 'existing' else 'Nueva visualización propuesta'
    return f'''<section class="slot" id="{E(v['id'])}" data-sec="{num}" data-kind="{v.get('kind')}" data-text="{E((b['heading'] + ' ' + ' '.join(b['paragraphs'])).lower())}">
<div class="crumbs">{num} · {E(sec['title'])} › {E(b.get('subtopicId') or 'bloque de apoyo')} › {E(b['heading'])} › ¶{pi + 1}</div>
<h3>{E(b['heading'])} <span class="kind {v.get('kind')}">{kind}</span></h3>
<details class="ctx"><summary>Texto del bloque (el párrafo ancla resaltado)</summary>{paras}</details>
<blockquote class="aq"><span class="pn">¶{pi + 1}</span> {md(b['paragraphs'][pi])}</blockquote>
<div class="meta"><p><b>Objetivo:</b> {E(v['objective'])}</p><p><b>Confusión que ataca:</b> {E(v['misconception'])}</p><p><b>Por qué aquí:</b> {E(v.get('why_here') or '')}</p></div>
{cur}
<div class="opts">{opts}</div>
<p class="recwhy"><b>Recomendación {E(v['recommended'])}:</b> {E(v['recommendation_reason'])}</p>
{f'<details class="tf"><summary>Hallazgos en el texto del curso ({len(v.get("text_findings") or [])})</summary><ul>{tf}</ul></details>' if tf else ''}
{f'<details class="tf"><summary>Correcciones tras el red team ({len(v.get("redteam_fixes") or [])})</summary><ul>{rf}</ul></details>' if rf else ''}
<fieldset class="choice"><legend>Tu elección para esta figura</legend>
{''.join(f'<label><input type="radio" name="c-{E(v["id"])}" value="{k}"> {lbl}</label>' for k, lbl in [('A','A'),('B','B'),('C','C'),('actual','Dejar la actual' if v.get('kind')=='existing' else 'Sin figura'),('texto','Solo texto')])}
<label class="note">Nota <input type="text" name="n-{E(v['id'])}" placeholder="ej. A pero con el color de C"></label></fieldset>
</section>'''

# nav
nav = collections.OrderedDict()
for v in viz:
    nav.setdefault(v['section'], []).append(v)
navhtml = ''.join(
    f'<li><a href="#sec-{s}">{s} · {E(inv[order[vs[0]["section_hash"]]]["title"])}</a><ol>' +
    ''.join(f'<li><a href="#{E(v["id"])}">{"◆" if v.get("kind")=="new" else "◇"} {E(inv[order[v["section_hash"]]]["theory"][v["block_index"]]["heading"][:48])}</a></li>' for v in vs) + '</ol></li>'
    for s, vs in nav.items())
body = ''
for s, vs in nav.items():
    title = inv[order[vs[0]['section_hash']]]['title']
    body += f'<h2 id="sec-{s}">{s} · {E(title)} <small>({len(vs)} visualizaciones)</small></h2>' + ''.join(slot_html(v) for v in vs)

# coverage table (blocks per section with/without any visual after this pass)
cov_rows = ''
covered = {(v['section_hash'], v['block_index']) for v in viz}
for i, s in enumerate(inv):
    blocks = s['theory']; tagged = [bi for bi, b in enumerate(blocks) if b.get('subtopicId')]
    has_now = {bi for bi, b in enumerate(blocks) if b.get('figure') or b.get('figures') or b.get('screenshots')}
    prop = {bi for (h, bi) in covered if h == s['id']}
    sub = sorted({blocks[bi]['subtopicId'] for bi in tagged})
    sub_cov = sorted({blocks[bi]['subtopicId'] for bi in tagged if bi in has_now | prop})
    cov_rows += f'<tr><td>S{i+1:02d}</td><td>{len(blocks)}</td><td>{len(has_now)}</td><td>{len(prop - has_now)}</td><td>{len(sub_cov)}/{len(sub)}</td></tr>'

counts = collections.Counter(o['format'] for v in viz for o in v['options'])
n_new = sum(v.get('kind') == 'new' for v in viz); n_ex = len(viz) - n_new
SELF_ONLY = {'S01-new-b14', 'S02-new-b6', 'S02-new-b11', 'S03-new-b19'}  # designed last; self red-team only
n_new13 = sum(v.get('kind') == 'new' and v['section'] in ('S01', 'S02', 'S03') for v in viz)
n_tf = sum(len(v.get('text_findings') or []) for v in viz)
rt = collections.Counter(f['severity'] for f in redteam)
fixed = sum(1 for x in (fixlog if isinstance(fixlog, list) else fixlog.values()) if (x.get('status') if isinstance(x, dict) else None) == 'fixed')

page = f'''<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>PyArcana S01–S15 · Atlas de visualizaciones V5 (3 opciones por figura)</title>
<meta name="claude:search" content="Atlas para elegir visualizaciones de un curso de Python para principiantes: cada tarjeta muestra un párrafo de la lección, la figura actual y tres alternativas dibujadas. Se recorre por sección, subtema y párrafo, con pasos navegables, filtros y una elección por figura que se copia como JSON. Parecido a un catálogo de diseño o una galería de comparación.">
<style>{theme.replace('.dark{', '.dark,:root[data-theme=dark]{')}
*{{box-sizing:border-box}} body{{margin:0;font:15px/1.55 Inter,system-ui,"Segoe UI",Roboto,Arial,sans-serif;background:var(--background);color:var(--foreground)}}
a{{color:var(--fig-4)}} code{{font-family:var(--font-mono);font-size:.9em;overflow-wrap:anywhere;word-break:break-word}}
.top{{position:sticky;top:0;z-index:5;background:var(--background);border-bottom:1px solid var(--border);padding:.6rem 1rem;display:flex;gap:.6rem;flex-wrap:wrap;align-items:center}}
.top h1{{font-size:1.05rem;margin:0 1rem 0 0}} .top input,.top select,.top button{{font:inherit;min-height:40px;padding:.35rem .6rem;border:1px solid var(--muted-foreground);border-radius:6px;background:var(--card);color:var(--foreground)}}
.wrap{{display:grid;grid-template-columns:290px minmax(0,1fr);gap:1.5rem;max-width:1700px;margin:0 auto;padding:1rem}}
nav.toc{{position:sticky;top:4rem;max-height:calc(100vh - 5rem);overflow:auto;font-size:13px}} nav.toc ol{{padding-left:1rem}} nav.toc>ol{{padding-left:0;list-style:none}} nav.toc a{{text-decoration:none;color:var(--foreground)}} nav.toc a:hover{{text-decoration:underline}}
.intro{{background:var(--card);border:1px solid var(--border);border-radius:10px;padding:1rem 1.25rem}}
.intro table{{border-collapse:collapse;font-size:13px;display:block;overflow-x:auto;max-width:100%}} .intro,.slot{{overflow-wrap:anywhere}} .intro td,.intro th{{border:1px solid var(--border);padding:.2rem .5rem;text-align:left}}
h2{{margin-top:2.5rem;border-bottom:2px solid var(--fig-4);padding-bottom:.3rem}} h2 small{{font-weight:400;color:var(--muted-foreground)}}
.slot{{background:var(--card);border:1px solid var(--border);border-radius:12px;padding:1rem 1.25rem;margin:1.25rem 0}}
.crumbs{{font-size:12.5px;color:var(--muted-foreground)}} .slot h3{{margin:.3rem 0 .6rem}}
.kind{{font-size:12px;font-weight:600;border:1px solid currentColor;border-radius:99px;padding:.05rem .5rem;margin-left:.4rem;vertical-align:middle}} .kind.new{{color:var(--fig-1)}} .kind.existing{{color:var(--fig-4)}}
blockquote.aq{{margin:.5rem 0;border-left:4px solid var(--fig-2);background:var(--muted);padding:.5rem .8rem;border-radius:0 6px 6px 0}}
.pn{{font-family:var(--font-mono);font-size:12px;color:var(--muted-foreground)}} .para{{margin:.4rem 0}} .para.anchor{{background:var(--muted);outline:2px solid var(--fig-2);border-radius:4px;padding:.2rem .4rem}}
.meta p{{margin:.25rem 0}}
.current{{margin:.8rem 0;padding:.6rem;border:1px dashed var(--muted-foreground);border-radius:8px}} .current img{{max-width:min(560px,100%);display:block;border-radius:6px}} .current h4,.current h5{{margin:.2rem 0 .4rem}}
.opts{{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,470px),1fr));gap:1rem;margin-top:1rem}}
.opt{{border:1px solid var(--border);border-radius:10px;padding:.7rem;background:var(--background);display:flex;flex-direction:column;gap:.4rem}} .opt.rec{{border:2px solid var(--fig-1)}}
.opt header{{display:flex;gap:.4rem;flex-wrap:wrap;align-items:baseline}} .okey{{font-family:var(--font-mono);font-weight:700;border:1.5px solid var(--foreground);border-radius:5px;padding:0 .35rem}}
.fmt{{font-size:12px;color:var(--muted-foreground);border:1px solid var(--border);border-radius:99px;padding:0 .45rem}} .badge{{font-size:12px;color:var(--fig-1);font-weight:700}}
.render svg,.frame svg{{width:100%;min-width:0;max-width:560px;height:auto;display:block;background:var(--card);border-radius:6px}}
.stepbar{{display:flex;gap:.4rem;align-items:center;margin-bottom:.4rem}} .stepbar button{{font:inherit;min-height:40px;min-width:44px;padding:.15rem .6rem;border:1px solid var(--muted-foreground);border-radius:6px;background:var(--card);color:var(--foreground);cursor:pointer}} .stepbar button:focus-visible,.top :focus-visible,summary:focus-visible,input:focus-visible{{outline:3px solid var(--fig-4);outline-offset:2px}}
.stepper.showall .frame{{display:block!important;margin-bottom:.8rem}} .steptext{{margin:.3rem 0 0;font-size:14px}}
.cap{{margin:.2rem 0;font-size:14px}} details{{font-size:13.5px}} summary{{cursor:pointer;color:var(--fig-4)}} .sc th{{text-align:left;font-weight:500;padding-right:.6rem}} .sc td{{letter-spacing:.1em}} .ver{{padding-left:1.1rem}} .ver code{{white-space:pre-wrap;word-break:break-word;display:block;max-width:100%}} .opt{{min-width:0}}
.recwhy{{margin:.8rem 0 .3rem}} .choice{{border:1px solid var(--muted-foreground);border-radius:8px;margin-top:.6rem;display:flex;flex-wrap:wrap;gap:.3rem 1rem;align-items:center}} .choice .note{{flex:1 1 260px}} .choice .note input{{width:100%;font:inherit;padding:.25rem .4rem;border:1px solid var(--muted-foreground);border-radius:5px;background:var(--card);color:var(--foreground)}}
.slot.hide{{display:none}} #picked{{font-size:13px;color:var(--muted-foreground)}}
@media (max-width:900px){{.wrap{{grid-template-columns:minmax(0,1fr)}} nav.toc{{position:static;max-height:none}}}}
@media print{{.top,nav.toc,.choice{{display:none}} .wrap{{display:block}} .frame{{display:block!important}}}}
</style></head><body>
<div class="top" role="search"><h1>Atlas de visualizaciones S01–S15 · V5</h1>
<label>Sección <select id="fsec"><option value="">Todas</option>{''.join(f'<option>{s}</option>' for s in nav)}</select></label>
<label>Tipo <select id="fkind"><option value="">Todas</option><option value="existing">Rediseños</option><option value="new">Nuevas</option></select></label>
<label>Buscar <input id="fq" type="search" placeholder="venv, commit, Decimal…"></label>
<button type="button" id="exp">Copiar elecciones (JSON)</button><span id="picked" aria-live="polite"></span><textarea id="expbox" hidden rows="4" style="width:100%;font:13px var(--font-mono)" aria-label="Elecciones en JSON"></textarea></div>
<div class="wrap"><nav class="toc" aria-label="Índice"><ol>{navhtml}</ol></nav><main>
<div class="intro"><h2 style="margin-top:0;border:0">Cómo usar este atlas</h2>
<p>Cada tarjeta corresponde a un <b>párrafo concreto</b> de una sección (sección › subtema › bloque › párrafo, resaltado). Para cada una verás la figura actual (si existe), <b>tres alternativas en formatos distintos</b> y la recomendación. Marca A, B, C, «dejar la actual» o «solo texto»; tus elecciones se guardan en este navegador y el botón <b>Copiar elecciones</b> copia un JSON que puedes pegarme para aplicarlo al curso.</p>
<p><b>{len(viz)} visualizaciones · {3*len(viz)} alternativas</b>: {n_ex} rediseños de las figuras existentes de S01–S15 (todas las que hay) y {n_new} figuras nuevas: {n_new13} en S01–S03, donde el principiante tiene menos conocimientos previos, y una para cada uno de los 75 subtemas de S04–S15 que hoy no tienen ninguna. Formatos: {', '.join(f"{FMT[k]} {c}" for k, c in counts.most_common())}.</p>
<p><b>Qué está verificado:</b> cada comando, salida y error que aparece se ejecutó de verdad (Python 3.12/3.13, venv, pip, git, ruff, numpy 2.2.6, pandas 3.0.5); lo que no se pudo ejecutar (pantallas de Windows, la web de GitHub) está marcado «no ejecutado» con su fuente oficial. Un verificador automático comprueba en las {sum(len(o.get('steps') or [1]) for v in viz for o in v['options'])} imágenes: lienzo de 560, texto ≥ 11 px a 460 px, sin recortes ni etiquetas superpuestas, tema claro y oscuro, solo colores del curso. Revisiones independientes (otro revisor, cuatro rondas: técnica, pedagogía, visual/accesibilidad, español) cubrieron {len(viz) - len(SELF_ONLY)} de las {len(viz)} visualizaciones (las {len(SELF_ONLY)} últimas, {', '.join(sorted(SELF_ONLY))}, solo tuvieron la autorrevisión de quien las diseñó): {sum(rt.values())} problemas ({rt['must']} graves); todos los graves se corrigieron y los menores descartados llevan su motivo.</p>
<p><b>Qué no está demostrado:</b> la rúbrica 1–3 es juicio experto, no una medición. Nada aquí prueba que una alternativa enseñe mejor a personas reales; para eso hace falta la prueba con principiantes descrita al final. Las figuras de interfaz son <i>esquemas</i>, no capturas.</p>
<h3>Cobertura por sección (bloques de teoría)</h3><table><tr><th>Sección</th><th>Bloques</th><th>Con figura hoy</th><th>Nuevas propuestas aquí</th><th>Subtemas con visual (hoy + propuesta)</th></tr>{cov_rows}</table>
<p>Con estas propuestas, los 120 subtemas de S01–S15 tienen al menos una visualización (actual o propuesta). Pendiente y declarado: los bloques de apoyo sin subtema de S04–S15 no tienen propuesta nueva. {n_tf} hallazgos sobre el <b>texto</b> del curso (afirmaciones inexactas, términos sin explicar) aparecen en cada tarjeta.</p></div>
{body}
<section class="slot"><h2 style="margin-top:0">Cómo validar con principiantes (pendiente)</h2><p>Prueba moderada con 6–8 personas sin experiencia por figura clave de S01: la mitad ve la figura actual y la otra la elegida, en orden contrabalanceado. Medidas: tarea completada sin ayuda (p. ej. crear y activar <code>.venv</code> y correr la prueba), errores, peticiones de ayuda, una pregunta de transferencia y la misma pregunta a los 7 días. Es un estudio exploratorio, no un A/B con potencia estadística.</p></section>
</main></div>
<script>
(function(){{
const KEY='pyarcana-atlas-v5';let st={{}};try{{st=JSON.parse(localStorage.getItem(KEY)||'{{}}')}}catch(e){{}}
function save(){{try{{localStorage.setItem(KEY,JSON.stringify(st))}}catch(e){{}}const n=Object.keys(st).filter(k=>k.startsWith('c-')).length;document.getElementById('picked').textContent=n+' de {len(viz)} elegidas';}}
document.querySelectorAll('.choice input').forEach(i=>{{const v=st[i.name];if(i.type==='radio'&&v===i.value)i.checked=true;if(i.type==='text'&&v)i.value=v;i.addEventListener('change',()=>{{st[i.name]=i.value;save();}});}});save();
document.querySelectorAll('.stepper').forEach(s=>{{const fr=[...s.querySelectorAll('.frame')];let k=0;const c=s.querySelector('.count');
function show(){{fr.forEach((f,i)=>f.hidden=i!==k);c.textContent='Paso '+(k+1)+' de '+fr.length;}}
s.querySelector('.prev').onclick=()=>{{k=Math.max(0,k-1);show();}};s.querySelector('.next').onclick=()=>{{k=Math.min(fr.length-1,k+1);show();}};
s.querySelector('.all').onclick=e=>{{const on=s.classList.toggle('showall');e.target.textContent=on?'Uno a uno':'Ver todos';if(!on)show();}};}});
const fs=document.getElementById('fsec'),fk=document.getElementById('fkind'),fq=document.getElementById('fq');
function filt(){{const q=fq.value.trim().toLowerCase();document.querySelectorAll('main section.slot[id]').forEach(el=>{{const ok=(!fs.value||el.dataset.sec===fs.value)&&(!fk.value||el.dataset.kind===fk.value)&&(!q||el.dataset.text.includes(q)||el.id.toLowerCase().includes(q));el.classList.toggle('hide',!ok);}});}}
[fs,fk].forEach(x=>x.onchange=filt);fq.oninput=filt;
document.getElementById('exp').onclick=()=>{{const out={{}};document.querySelectorAll('main section.slot[id]').forEach(el=>{{const c=st['c-'+el.id],n=st['n-'+el.id];if(c||n)out[el.id]={{choice:c||null,note:n||''}};}});
const txt=JSON.stringify({{atlas:'V5',choices:out}},null,2);const box=document.getElementById('expbox');box.value=txt;box.hidden=false;
navigator.clipboard&&navigator.clipboard.writeText(txt).then(()=>{{document.getElementById('picked').textContent='Copiado: '+Object.keys(out).length+' elecciones';}},()=>{{box.select();document.getElementById('picked').textContent='Selecciona y copia el texto';}});}};
}})();
</script></body></html>'''
out = sys.argv[1] if len(sys.argv) > 1 else '/tmp/pyarcana-atlas-v5/index.html'
os.makedirs(os.path.dirname(out), exist_ok=True)
open(out, 'w').write(page)
print(f'OK {out} {len(page)/1e6:.2f} MB · {len(viz)} slots · {3*len(viz)} options')
