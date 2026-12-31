#!/usr/bin/env python3
"""Pone el control de ingreso (AppsPlataforma/acceso/entalpia-acceso.js) en todas las páginas que exigen cuenta.

Uso (desde la raíz del repositorio):
    python3 herramientas/aplicar_acceso.py             # aplica; no duplica si ya está
    python3 herramientas/aplicar_acceso.py --revisar   # solo avisa qué páginas están sin control

Todo .html de las carpetas protegidas lleva el control, salvo los de EXCEPTO.
Isoflux: se marca iso_base.html; después hay que compilar con isoflux-src/build.py.
"""
import glob, os, re, sys

os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
# Ojo: GitHub Pages no publica carpetas que empiezan por "_"; por eso el control no vive en _kit.
LINEA = '<script src="/AppsPlataforma/acceso/entalpia-acceso.js"></script>'
CARPETAS = ['AppsPlataforma', 'CursosPlataforma', 'extensiones', 'concali', 'hl_gas']
SUELTAS = ['Modales Plataforma/ModalERP_CRM_V1.html', 'Modales Plataforma/CentroDeObras.html', 'Modales Plataforma/CRM.html', 'Modales Plataforma/Bodega.html', 'inse/Mensajeria _INSE.html',
           'comservicios/interfaz_colgas.html', 'comservicios/interfaz_colgas_v3.html']
EXCEPTO = ('AppsPlataforma/_kit/',                                  # piezas, no páginas
           'AppsPlataforma/CadgasV2/isoflux-demo-modal.html',       # demostración pública
           'AppsPlataforma/CadgasV2/Isoflux_V18_Entalpia_Lab (1).html',  # sale de iso_base.html al compilar
           'AppsPlataforma/CadgasV2/isoflux-src/Explorador_Isoflux.html',
           'AppsPlataforma/CadgasV2/isoflux-src/Perfil_Usuario_Isoflux.html')

paginas = sorted({p.replace(os.sep, '/') for c in CARPETAS for p in glob.glob(c + '/**/*.html', recursive=True)} | set(SUELTAS))
faltan = 0
for p in paginas:
    if p.startswith(EXCEPTO):
        continue
    with open(p, encoding='utf-8', newline='') as f:
        t = f.read()
    if LINEA in t:
        continue
    faltan += 1
    if '--revisar' in sys.argv:
        print('SIN CONTROL', p)
        continue
    m = re.search(r'<head(\s[^>]*)?>', t, re.I) or re.search(r'<!doctype[^>]*>', t, re.I)
    i = m.end() if m else 0
    with open(p, 'w', encoding='utf-8', newline='') as f:
        f.write(t[:i] + LINEA + t[i:])
    print('aplicado', p)
print('páginas revisadas:', len(paginas), '· sin control' if '--revisar' in sys.argv else '· modificadas', faltan)
sys.exit(1 if faltan and '--revisar' in sys.argv else 0)
