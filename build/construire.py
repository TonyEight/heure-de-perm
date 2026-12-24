"""Assemble le jeu en un seul fichier autonome, index.html. Usage : python3 -I build/construire.py [AAAA-MM-JJ]"""
import base64, datetime, pathlib, sys

ICI = pathlib.Path(__file__).resolve().parent
lire = lambda p: (ICI / p).read_text(encoding="utf-8")
date = datetime.date.fromisoformat(sys.argv[1]) if len(sys.argv) > 1 else datetime.date.today()

POLICES = [("Shrikhand", "shrikhand", "400"), ("Figtree", "figtree", "300 900"), ("Playwrite FR Moderne", "playwrite", "400")]
polices = "\n".join(
    f"@font-face{{font-family:'{nom}';font-weight:{graisse};font-display:block;src:url(data:font/woff2;base64,"
    f"{base64.b64encode((ICI / 'polices' / f'{fichier}.woff2').read_bytes()).decode()}) format('woff2')}}"
    for nom, fichier, graisse in POLICES)
code = "\n".join(lire(f"code/{m}.js") for m in ["base", "belote", "domino", "chinois", "langues", "creole", "cru", "donnees", "art", "visages", "son", "table", "installe", "ui"])
code = code.replace("__SONS__", base64.b64encode((ICI / "sons" / "table.mp3").read_bytes()).decode())
code = code.replace("__DATE__", date.strftime("%d/%m/%Y"))
if "</script" in code:
    sys.exit("Le code contient une balise script fermante.")
page = lire("gabarit.html").replace("/*POLICES*/", polices).replace("/*STYLE*/", lire("style.css")).replace("/*CODE*/", code)
(ICI.parent / "index.html").write_text(page, encoding="utf-8")
print(f"index.html : {len(page.encode()) // 1024} Ko, version du {date:%d/%m/%Y}")
