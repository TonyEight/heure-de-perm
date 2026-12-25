"""Assemble le jeu en un seul fichier autonome, index.html. Usage : python3 -I build/construire.py"""
import base64, collections, html, pathlib, re, subprocess, sys

ICI = pathlib.Path(__file__).resolve().parent
lire = lambda p: (ICI / p).read_text(encoding="utf-8")


def version(page):
    """Numéro du jeu : part de la page changée depuis la dernière mise en ligne (origin/main)."""
    numero = lambda t: [int(x) for m in re.findall(r">Version (\d+)\.(\d+)\.(\d+)<", t) for x in m]
    git = lambda *a: subprocess.run(["git", "-C", str(ICI), *a], capture_output=True)
    try:
        en_ligne = git("show", "origin/main:index.html")
    except OSError:
        en_ligne = None
    if not en_ligne or en_ligne.returncode:  # pas de git ou pas de dépôt distant : le numéro reste le même
        return numero((ICI.parent / "index.html").read_text(encoding="utf-8")) or [1, 0, 0]
    avant = en_ligne.stdout.decode()
    v = numero(avant)
    if not v:
        return [1, 0, 0]
    x, y = (collections.Counter(re.split(r"[\n;{}\[\]]", t)) for t in (avant, page.replace("__VERSION__", ".".join(map(str, v)))))
    part = (sum((x - y).values()) + sum((y - x).values())) / (sum(x.values()) + sum(y.values()))
    if not git("diff", "--quiet", "origin/main", "--", ":/", ":(top,exclude)index.html").returncode:
        return v
    return [v[0] + 1, 0, 0] if part >= .1 else [v[0], v[1] + 1, 0] if part >= .001 else [v[0], v[1], v[2] + 1]


POLICES = [("Shrikhand", "shrikhand", "400"), ("Figtree", "figtree", "300 900"), ("Playwrite FR Moderne", "playwrite", "400")]
polices = "\n".join(
    f"@font-face{{font-family:'{nom}';font-weight:{graisse};font-display:block;src:url(data:font/woff2;base64,"
    f"{base64.b64encode((ICI / 'polices' / f'{fichier}.woff2').read_bytes()).decode()}) format('woff2')}}"
    for nom, fichier, graisse in POLICES)
code = "\n".join(lire(f"code/{m}.js") for m in ["base", "belote", "domino", "chinois", "langues", "creole", "cru", "donnees", "art", "visages", "son", "table", "installe", "ui"])
code = code.replace("__SONS__", base64.b64encode((ICI / "sons" / "table.mp3").read_bytes()).decode())
if "</script" in code:
    sys.exit("Le code contient une balise script fermante.")
page = lire("gabarit.html").replace("/*POLICES*/", polices).replace("/*STYLE*/", lire("style.css")).replace("/*CODE*/", code)
# les trois derniers titres du journal, annoncés avec la mise à jour
titres = re.findall(r"^- \*\*(.+?)\*\*", lire("../CHANGELOG.md"), re.M)[:3]
page = page.replace("__NOUVEAU__", html.escape(", ".join(titres).lower()))
numero = ".".join(map(str, version(page)))
page = page.replace("__VERSION__", numero)
(ICI.parent / "index.html").write_text(page, encoding="utf-8")
print(f"index.html : {len(page.encode()) // 1024} Ko, version {numero}")
