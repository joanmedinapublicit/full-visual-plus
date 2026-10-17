#!/usr/bin/env python3
"""Imagenes y video en fal.ai desde cualquier proyecto, con control de gasto.

Clave: ~/.fal_key (una linea) o FAL_KEY en el entorno. La cuenta de fal duena de
esa clave es la que paga.
  python3 gen.py modelos                         # lista modelos y precios
  python3 gen.py gastos                          # cuanto llevas gastado (estimado)
  python3 gen.py img -m flux2 -n 4 -p "prompt"   # lote de imagenes
  python3 gen.py img -m banana-edit -n 4 -p "..." --ref foto.png
  python3 gen.py vid -m seedance-mini -s 5 --ref foto.png -p "..."
  python3 gen.py voz -t "texto" --voice Brian --lang es      # voz ElevenLabs (mp3 + marcas de tiempo)
  python3 gen.py habla -m veo31-fast --ref cara.png -p "escena + dialogo" -s 8
  python3 gen.py habla -m omnihuman --ref cara.png --audio voz.mp3
  python3 gen.py musica -p "prompt" -s 40 -n 2      # o --plan plan.json (secciones con letra)
  python3 gen.py sfx --lista efectos.json            # [{"nombre","texto","s","loop"}]
  --dry: coste sin gastar. --yes: sin confirmacion. --dest DIR: copia el lote a DIR.
  --ratio 1:1|9:16|16:9|3:4|4:3 (por defecto 1:1). --style "...": sufijo al prompt.
Salida: ~/fal/out/<lote>/ + ~/fal/out/index.html (galeria). Gastos: ~/fal/gastos.csv
Precios y topes: precios.json junto a este script.
"""
import urllib.error
import argparse, base64, csv, json, mimetypes, os, pathlib, shutil, sys, time, urllib.request, concurrent.futures as cf

ROOT = pathlib.Path(__file__).resolve().parent; PRECIOS = ROOT/"precios.json"
DATA = pathlib.Path(os.environ.get("FAL_HOME", pathlib.Path.home()/"fal"))
OUT = DATA/"out"; OUT.mkdir(parents=True, exist_ok=True); LEDGER = DATA/"gastos.csv"
P = json.loads(PRECIOS.read_text())

def key():
    k = os.environ.get("FAL_KEY"); f = pathlib.Path.home()/".fal_key"
    if not k and f.exists(): k = f.read_text().strip()
    if not k: sys.exit("Falta la clave: crea ~/.fal_key con la API key de fal.ai")
    return k

def http(url, body=None, k=None):
    req = urllib.request.Request(url, data=json.dumps(body).encode() if body is not None else None,
                                 headers={"Content-Type": "application/json", "Authorization": f"Key {k}"})
    try:
        with urllib.request.urlopen(req, timeout=120) as r: return json.load(r)
    except urllib.error.HTTPError as e:
        raise RuntimeError(f"HTTP {e.code} {url}: {e.read().decode()[:800]}") from None

def run(model_id, payload, k, wait=600):
    """Cola de fal: envia, espera, devuelve resultado."""
    sub = http(f"https://queue.fal.run/{model_id}", payload, k)
    status_url, resp_url = sub["status_url"], sub["response_url"]
    t0 = time.time()
    while time.time() - t0 < wait:
        st = http(status_url, None, k)
        if st["status"] == "COMPLETED": return http(resp_url, None, k)
        if st["status"] in ("FAILED", "ERROR"): raise RuntimeError(st)
        time.sleep(2)
    raise TimeoutError(model_id)

def data_uri(path):
    mime = mimetypes.guess_type(path)[0] or "image/png"
    return f"data:{mime};base64," + base64.b64encode(pathlib.Path(path).read_bytes()).decode()

def upload(path, k):
    """Sube un archivo local al CDN de fal y devuelve su URL (audio y video no van bien como data URI)."""
    path = pathlib.Path(path); mime = mimetypes.guess_type(str(path))[0] or "application/octet-stream"
    ini = http("https://rest.alpha.fal.ai/storage/upload/initiate?storage_type=fal-cdn-v3",
               {"content_type": mime, "file_name": path.name}, k)
    req = urllib.request.Request(ini["upload_url"], data=path.read_bytes(), method="PUT", headers={"Content-Type": mime})
    urllib.request.urlopen(req, timeout=300).close()
    return ini["file_url"]

def download(url, dest):
    with urllib.request.urlopen(url, timeout=120) as r: dest.write_bytes(r.read())

# ---------- gasto ----------
def gastado(mes=True):
    if not LEDGER.exists(): return 0.0
    tot = 0.0; ym = time.strftime("%Y-%m")
    for row in csv.DictReader(LEDGER.open()):
        if not mes or row["fecha"].startswith(ym): tot += float(row["usd"])
    return tot

def apunta(modelo, n, usd, lote):
    new = not LEDGER.exists()
    with LEDGER.open("a", newline="") as f:
        w = csv.writer(f)
        if new: w.writerow(["fecha", "modelo", "unidades", "usd", "lote"])
        w.writerow([time.strftime("%Y-%m-%d %H:%M"), modelo, n, f"{usd:.3f}", lote])

def confirma(coste, args):
    mes = gastado()
    print(f"Coste estimado del lote: ${coste:.2f}  |  gastado este mes: ${mes:.2f} de ${P['tope_mensual_usd']:.2f}")
    if coste > P["tope_por_lote_usd"]: sys.exit(f"Supera el tope por lote (${P['tope_por_lote_usd']}). Sube tope_por_lote_usd en {PRECIOS} si lo quieres.")
    if mes + coste > P["tope_mensual_usd"]: sys.exit(f"Superaria el tope mensual. Sube tope_mensual_usd en {PRECIOS} si lo quieres.")
    if args.dry: sys.exit("(--dry) no se ha gastado nada")
    if not args.yes and input("¿Lanzar? [s/N] ").lower() != "s": sys.exit("cancelado")

def entrega(lot, dest):
    if not dest: return
    d = pathlib.Path(dest).expanduser()/lot.name; shutil.copytree(lot, d, dirs_exist_ok=True)
    print(f"copiado a {d}")

# ---------- galeria ----------
def gallery():
    secs = []
    for d in sorted([d for d in OUT.iterdir() if d.is_dir()], reverse=True):
        meta = json.loads((d/"meta.json").read_text()) if (d/"meta.json").exists() else {}
        items = ""
        for f in sorted(d.iterdir()):
            if f.suffix == ".png": items += f'<figure onclick="t(this)" data-p="{d.name}/{f.name}"><img loading="lazy" src="{d.name}/{f.name}"><figcaption>{f.stem}</figcaption></figure>'
            elif f.suffix == ".mp3": items += f'<figure onclick="t(this)" data-p="{d.name}/{f.name}"><audio src="{d.name}/{f.name}" controls style="width:100%;margin-top:28px"></audio><figcaption>{f.stem}</figcaption></figure>'
            elif f.suffix == ".mp4": items += f'<figure onclick="t(this)" data-p="{d.name}/{f.name}"><video src="{d.name}/{f.name}" controls muted loop></video><figcaption>{f.stem}</figcaption></figure>'
        secs.append(f'<section><h2>{d.name} · {meta.get("modelo","")} · ${meta.get("usd",0):.2f}</h2><p>{meta.get("prompt","")}</p><div class=g>{items}</div></section>')
    html = f"""<!doctype html><meta charset=utf-8><title>fal · galeria</title>
<style>body{{background:#0d0d10;color:#ddd;font:14px system-ui;margin:0;padding:16px 16px 80px}}h2{{margin:24px 0 4px;font-size:13px;opacity:.6}}p{{margin:0 0 12px;font-size:12px;opacity:.5;max-width:900px}}
.g{{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px;align-items:start}}figure{{margin:0;cursor:pointer;border-radius:12px;overflow:hidden;border:2px solid transparent;position:relative}}
figure.on{{border-color:#7cf}}img,video{{width:100%;display:block}}figcaption{{position:absolute;top:6px;left:8px;font-size:11px;background:#0008;padding:2px 6px;border-radius:6px}}
#bar{{position:fixed;bottom:0;left:0;right:0;background:#16161bcc;backdrop-filter:blur(12px);padding:12px 16px;display:flex;gap:12px;align-items:center;font-size:13px}}
textarea{{flex:1;height:36px;background:#000;color:#9cf;border:1px solid #333;border-radius:8px;font:12px monospace;padding:6px}}</style>
<div style="font-size:12px;opacity:.6">Gasto estimado este mes: ${gastado():.2f} · total: ${gastado(False):.2f}</div>
{''.join(secs)}
<div id=bar><span id=n>0 elegidas</span><textarea id=sel readonly placeholder="Copia esto y pégamelo en el chat"></textarea><button onclick="c()">Copiar</button></div>
<script>const S=new Set();function t(f){{f.classList.toggle('on');const p=f.dataset.p;S.has(p)?S.delete(p):S.add(p);n.textContent=S.size+' elegidas';sel.value=[...S].join(' ')}}
function c(){{navigator.clipboard.writeText(sel.value)}}</script>"""
    (OUT/"index.html").write_text(html)

# ---------- comandos ----------
def cmd_modelos(_):
    print("IMAGEN (USD por imagen)")
    for n, m in P["imagen"].items(): print(f"  {n:12s} ${m['usd']:.3f}  {m['desc']}")
    print("VIDEO (USD por segundo)")
    for n, m in P["video"].items(): print(f"  {n:14s} ${m['usd_seg']:.2f}/s  {m['desc']}  (5 s = ${m['usd_seg']*5:.2f})")
    print("HABLA (persona hablando, USD por segundo)")
    for n, m in P.get("habla", {}).items(): print(f"  {n:14s} ${m['usd_seg']:.2f}/s  {m['desc']}")
    print("VOZ")
    for n, m in P.get("voz", {}).items(): print(f"  {n:14s} ${m['usd_1k']:.2f}/1000 car.  {m['desc']}")
    print(f"Topes: ${P['tope_por_lote_usd']} por lote, ${P['tope_mensual_usd']} al mes ({PRECIOS})")

def cmd_gastos(_):
    print(f"Este mes: ${gastado():.2f}   Total: ${gastado(False):.2f}   (estimado; el real esta en fal.ai/dashboard/billing)")
    if LEDGER.exists(): print(LEDGER.read_text())

def payload_img(m, prompt, ref, ratio):
    if m.startswith("banana"):
        p = {"prompt": prompt, "aspect_ratio": ratio, "num_images": 1}
        if ref: p["image_urls"] = [data_uri(ref)]
        return p
    size = {"9:16": "portrait_16_9", "16:9": "landscape_16_9", "1:1": "square_hd", "3:4": "portrait_4_3", "4:3": "landscape_4_3"}.get(ratio, "square_hd")
    p = {"prompt": prompt, "image_size": size, "num_images": 1}
    if ref: p["image_url"] = data_uri(ref)
    return p

def cmd_img(a):
    m = P["imagen"].get(a.m) or sys.exit(f"modelo desconocido: {a.m}. Usa: python3 gen.py modelos")
    if a.ref and a.m == "banana": a.m = "banana-edit"; m = P["imagen"]["banana-edit"]
    coste = m["usd"] * a.n; confirma(coste, a); k = key()
    prompt = f"{a.p}. {a.style}" if a.style else a.p
    lot = OUT/(a.name or time.strftime("%Y%m%d-%H%M%S")+"-"+a.m); lot.mkdir(parents=True, exist_ok=True)
    (lot/"meta.json").write_text(json.dumps({"prompt": prompt, "modelo": a.m, "usd": coste, "ref": a.ref, "cwd": os.getcwd()}, ensure_ascii=False, indent=1))
    def one(i):
        try:
            res = run(m["id"], payload_img(a.m, prompt, a.ref, a.ratio), k)
            download(res["images"][0]["url"], lot/f"{i:02d}.png"); return True
        except Exception as e: print(f"{i} fallo: {str(e)[:200]}", file=sys.stderr); return False
    with cf.ThreadPoolExecutor(4) as ex: ok = sum(ex.map(one, range(1, a.n+1)))
    apunta(a.m, ok, m["usd"]*ok, lot.name); gallery(); entrega(lot, a.dest)
    print(f"{ok}/{a.n} imagenes en {lot}  ·  gastado ${m['usd']*ok:.2f}  ·  galeria: {OUT/'index.html'}")

def cmd_vid(a):
    m = P["video"].get(a.m) or sys.exit(f"modelo desconocido: {a.m}")
    if not a.ref: sys.exit("video: necesita --ref con la imagen de partida")
    coste = m["usd_seg"] * a.s; confirma(coste, a); k = key()
    lot = OUT/(a.name or time.strftime("%Y%m%d-%H%M%S")+"-"+a.m); lot.mkdir(parents=True, exist_ok=True)
    (lot/"meta.json").write_text(json.dumps({"prompt": a.p, "modelo": a.m, "usd": coste, "ref": a.ref, "seg": a.s, "cwd": os.getcwd()}, ensure_ascii=False, indent=1))
    res = run(m["id"], {"prompt": a.p, "image_url": data_uri(a.ref), "duration": str(a.s), "resolution": "720p"}, k, wait=900)
    download(res["video"]["url"], lot/"01.mp4"); apunta(a.m, a.s, coste, lot.name); gallery(); entrega(lot, a.dest)
    print(f"video en {lot/'01.mp4'}  ·  gastado ${coste:.2f}")

def audio_seg(path):
    import subprocess
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)], capture_output=True, text=True)
    return float(out.stdout.strip())

def nuevo_lote(a, modelo, meta):
    lot = OUT/(a.name or time.strftime("%Y%m%d-%H%M%S")+"-"+modelo); lot.mkdir(parents=True, exist_ok=True)
    (lot/"meta.json").write_text(json.dumps({"modelo": modelo, "cwd": os.getcwd(), **meta}, ensure_ascii=False, indent=1))
    return lot

def cmd_voz(a):
    m = P["voz"].get(a.m) or sys.exit(f"voz desconocida: {a.m}")
    texto = pathlib.Path(a.t[1:]).read_text().strip() if a.t.startswith("@") else a.t
    coste = m["usd_1k"] * len(texto) / 1000; confirma(coste, a); k = key()
    lot = nuevo_lote(a, a.m, {"prompt": texto, "usd": coste, "voice": a.voice})
    p = {"text": texto, "voice": a.voice, "timestamps": True}
    if a.lang: p["language_code"] = a.lang
    if a.stability is not None: p["stability"] = a.stability
    res = run(m["id"], p, k)
    download(res["audio"]["url"], lot/"voz.mp3")
    if res.get("timestamps"): (lot/"voz.words.eleven.json").write_text(json.dumps(res["timestamps"], ensure_ascii=False))
    apunta(a.m, len(texto), coste, lot.name); gallery(); entrega(lot, a.dest)
    print(f"voz en {lot/'voz.mp3'} ({audio_seg(lot/'voz.mp3'):.1f} s)  ·  gastado ${coste:.3f}")

def cmd_habla(a):
    m = P["habla"].get(a.m) or sys.exit(f"modelo desconocido: {a.m}. Usa: python3 gen.py modelos")
    if not a.ref: sys.exit("habla: necesita --ref con la foto de la persona")
    if m["tipo"] == "audio":
        if not a.audio: sys.exit(f"{a.m}: necesita --audio (mp3/wav). Genera uno con: gen.py voz")
        seg = audio_seg(a.audio)
        payload = {"image_url": data_uri(a.ref), "audio_url": data_uri(a.audio)}
        if a.m == "fabric": payload["resolution"] = a.res or "720p"
        elif a.res: payload["resolution"] = a.res
        if a.p and a.m == "omnihuman": payload["prompt"] = a.p
        usd_seg = 0.08 if a.m == "fabric" and a.res == "480p" else m["usd_seg"]
    else:
        if not a.p: sys.exit(f"{a.m}: necesita -p con la escena y el dialogo")
        seg = min((d for d in (4, 6, 8) if d >= a.s), default=8)
        payload = {"prompt": a.p, "image_url": data_uri(a.ref), "duration": f"{seg}s", "generate_audio": True,
                   "resolution": a.res or "720p", "aspect_ratio": a.ratio if a.ratio in ("9:16", "16:9") else "auto"}
        if a.neg: payload["negative_prompt"] = a.neg
        if a.seed is not None: payload["seed"] = a.seed
        usd_seg = m["usd_seg"]
    coste = usd_seg * (int(seg) + (seg % 1 > 0)); confirma(coste, a); k = key()
    payload["image_url"] = upload(a.ref, k)
    if "audio_url" in payload: payload["audio_url"] = upload(a.audio, k)
    lot = nuevo_lote(a, a.m, {"prompt": a.p or "", "usd": coste, "ref": a.ref, "audio": a.audio, "seg": seg})
    res = run(m["id"], payload, k, wait=1200)
    download(res["video"]["url"], lot/"01.mp4"); apunta(a.m, seg, coste, lot.name); gallery(); entrega(lot, a.dest)
    print(f"video en {lot/'01.mp4'} ({seg:.1f} s)  ·  gastado ${coste:.2f}")

def cmd_musica(a):
    m = P["musica"][a.m]
    plan = json.loads(pathlib.Path(a.plan).read_text()) if a.plan else None
    seg = sum(x["duration_ms"] for x in plan["sections"]) / 1000 if plan else a.s
    import math
    coste = a.n * m["usd_min"] * math.ceil(seg / 60); confirma(coste, a); k = key()
    lot = nuevo_lote(a, a.m, {"prompt": a.p or json.dumps(plan, ensure_ascii=False)[:600], "usd": coste, "seg": seg})
    payload = {"output_format": "mp3_44100_192"}
    if plan:
        payload["composition_plan"] = plan; payload["respect_sections_durations"] = True
    else:
        payload.update({"prompt": a.p, "music_length_ms": int(seg * 1000)})
        if a.instrumental: payload["force_instrumental"] = True
    def una(i):
        res = run(m["id"], payload, k, wait=900)
        download(res["audio"]["url"], lot/f"{i+1:02d}.mp3"); return i
    with cf.ThreadPoolExecutor(a.n) as ex: list(ex.map(una, range(a.n)))
    apunta(a.m, a.n, coste, lot.name); gallery(); entrega(lot, a.dest)
    print(f"musica en {lot}  ·  gastado ${coste:.2f}")

def cmd_sfx(a):
    m = P["sfx"][a.m]
    lista = json.loads(pathlib.Path(a.lista).read_text())
    seg = sum(float(x.get("s", 5)) for x in lista)
    coste = m["usd_seg"] * seg; confirma(coste, a); k = key()
    lot = nuevo_lote(a, a.m, {"prompt": "; ".join(x["texto"] for x in lista)[:600], "usd": coste, "seg": seg})
    def una(x):
        p = {"text": x["texto"], "output_format": "mp3_44100_192", "prompt_influence": x.get("influencia", 0.45)}
        if x.get("s"): p["duration_seconds"] = float(x["s"])
        if x.get("loop"): p["loop"] = True
        res = run(m["id"], p, k)
        download(res["audio"]["url"], lot/f"{x['nombre']}.mp3"); return x["nombre"]
    with cf.ThreadPoolExecutor(6) as ex: done = list(ex.map(una, lista))
    apunta(a.m, len(lista), coste, lot.name); gallery(); entrega(lot, a.dest)
    print(f"{len(done)} efectos en {lot}  ·  gastado ${coste:.3f}")

if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sp = ap.add_subparsers(dest="cmd", required=True)
    sp.add_parser("modelos").set_defaults(f=cmd_modelos); sp.add_parser("gastos").set_defaults(f=cmd_gastos)
    for c, f in (("img", cmd_img), ("vid", cmd_vid)):
        s = sp.add_parser(c); s.set_defaults(f=f)
        s.add_argument("-m", default="flux2" if c == "img" else "seedance-mini"); s.add_argument("-p", required=True)
        s.add_argument("-n", type=int, default=4); s.add_argument("-s", type=int, default=5, help="segundos de video")
        s.add_argument("--ref"); s.add_argument("--ratio", default="1:1"); s.add_argument("--name")
        s.add_argument("--style"); s.add_argument("--dest")
        s.add_argument("--dry", action="store_true"); s.add_argument("--yes", action="store_true")
    s = sp.add_parser("voz"); s.set_defaults(f=cmd_voz)
    s.add_argument("-m", default="elevenlabs-v3"); s.add_argument("-t", required=True, help='texto o @archivo.txt')
    s.add_argument("--voice", default="Brian"); s.add_argument("--lang"); s.add_argument("--stability", type=float)
    s.add_argument("--name"); s.add_argument("--dest"); s.add_argument("--dry", action="store_true"); s.add_argument("--yes", action="store_true")
    s = sp.add_parser("habla"); s.set_defaults(f=cmd_habla)
    s.add_argument("-m", default="veo31-fast"); s.add_argument("-p"); s.add_argument("--ref"); s.add_argument("--audio")
    s.add_argument("-s", type=int, default=8, help="segundos (solo veo: 4/6/8)"); s.add_argument("--res")
    s.add_argument("--ratio", default="9:16"); s.add_argument("--name"); s.add_argument("--dest")
    s.add_argument("--neg", help="negative prompt (veo)"); s.add_argument("--seed", type=int)
    s.add_argument("--dry", action="store_true"); s.add_argument("--yes", action="store_true")
    s = sp.add_parser("musica"); s.set_defaults(f=cmd_musica)
    s.add_argument("-m", default="elevenlabs-music"); s.add_argument("-p"); s.add_argument("--plan"); s.add_argument("-s", type=float, default=30)
    s.add_argument("-n", type=int, default=1); s.add_argument("--instrumental", action="store_true")
    s.add_argument("--name"); s.add_argument("--dest"); s.add_argument("--dry", action="store_true"); s.add_argument("--yes", action="store_true")
    s = sp.add_parser("sfx"); s.set_defaults(f=cmd_sfx)
    s.add_argument("-m", default="elevenlabs-sfx"); s.add_argument("--lista", required=True)
    s.add_argument("--name"); s.add_argument("--dest"); s.add_argument("--dry", action="store_true"); s.add_argument("--yes", action="store_true")
    a = ap.parse_args(); a.f(a)
