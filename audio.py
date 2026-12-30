"""Gera um MP3 para cada texto falado no site. Uso: python audio.py"""
import asyncio, hashlib, json, pathlib, re
import edge_tts

VOZES = {"ru-RU": "ru-RU-SvetlanaNeural", "pt-BR": "pt-BR-FranciscaNeural"}

def textos():
    def ler(*arqs):
        return "\n".join(pathlib.Path(a).read_text(encoding="utf-8") for a in arqs)
    licoes = ler(*sorted(pathlib.Path("js/dados/licoes").glob("*.js")))
    sons = ler("js/dados/sons.js")
    S = r'"((?:\\.|[^"\\])*)"'
    ru, pt = set(), set()
    def limpa_ru(s):  # o mesmo texto que o site fala: sem marca de tônica
        return json.loads(f'"{s}"').replace("'", "").replace("\u0301", "")
    for p, r in re.findall(rf'\bpt:{S},\s*ru:{S}', licoes):
        pt.add(json.loads(f'"{p}"')); ru.add(limpa_ru(r))
    for e in re.findall(rf'\bex:{S}', sons[:sons.index("var PTS=[")]):
        ru.add(limpa_ru(e))
    for e in re.findall(rf'\bex2?:{S}', sons[sons.index("var PTS=["):]):
        pt.add(json.loads(f'"{e}"'))
    return {"ru-RU": sorted(ru), "pt-BR": sorted(pt)}

async def main():
    raiz, mapa = pathlib.Path("audio"), {}
    for lang, lista in textos().items():
        (raiz / lang).mkdir(parents=True, exist_ok=True)
        mapa[lang] = {}
        for t in lista:
            nome = f"{lang}/{hashlib.sha1((VOZES[lang] + t).encode()).hexdigest()[:12]}.mp3"
            arq = raiz / nome
            if not arq.exists() or arq.stat().st_size == 0:
                tmp = arq.with_suffix(".tmp")
                for n in range(6):
                    try:
                        await edge_tts.Communicate(t, VOZES[lang]).save(str(tmp))
                        tmp.replace(arq)
                        print("ok", lang, t)
                        break
                    except Exception as e:
                        print(f"tentativa {n+1} falhou ({type(e).__name__}): {t}")
                        await asyncio.sleep(2 ** (n + 1))
                await asyncio.sleep(1)
            if arq.exists():
                mapa[lang][t] = nome
    (raiz / "manifest.json").write_text(json.dumps(mapa, ensure_ascii=False, indent=1), encoding="utf-8")
    print({k: len(v) for k, v in mapa.items()})

if __name__ == "__main__":
    asyncio.run(main())
