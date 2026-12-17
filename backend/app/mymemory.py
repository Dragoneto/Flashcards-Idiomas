"""Cliente único da MyMemory API.

- Rejeita avisos de cota ("MYMEMORY WARNING ...") em vez de tratá-los como tradução.
- Se MYMEMORY_EMAIL estiver definida (variável de ambiente), envia o parâmetro `de`,
  o que aumenta a cota diária gratuita da MyMemory.
"""
import os
import requests as http

URL = "https://api.mymemory.translated.net/get"


def traduzir(texto: str, par: str, timeout: int = 6):
    """Retorna a tradução, ou None se a API falhar, estourar a cota ou não traduzir."""
    params = {"q": texto, "langpair": par}
    email = os.getenv("MYMEMORY_EMAIL")
    if email:
        params["de"] = email
    try:
        j = http.get(URL, params=params, timeout=timeout).json()
        resultado = (j.get("responseData") or {}).get("translatedText") or ""
        if str(j.get("responseStatus")) != "200" or "MYMEMORY WARNING" in resultado.upper():
            return None
        return resultado.strip() or None
    except Exception:
        return None
