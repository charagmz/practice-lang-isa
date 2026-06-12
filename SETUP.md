# Setup — Practice English Isa + Pronunciation Assessment

## Requisitos

| Herramienta | Versión mínima | Para qué |
|-------------|----------------|----------|
| Node.js     | 20+            | Backend Express + Frontend Vite |
| pnpm        | 9+             | Gestor de paquetes JS |
| Python      | 3.11+          | Servicio de evaluación de pronunciación |
| ffmpeg      | reciente       | Normalización de audio (requisito del servicio Python) |

---

## 1. Clonar e instalar dependencias del frontend / backend Express

```powershell
cd PracticeEnglishIsa
pnpm install
```

## 2. Instalar dependencias del backend Express

```powershell
cd PracticeEnglishIsa/server
pnpm install
```

## 3. Sembrar la base de datos SQLite

```powershell
cd PracticeEnglishIsa/server
pnpm seed
```

Esto crea `server/data/practice-english.db` con 5 categorías y 25 frases nivel A1.

---

## 4. Instalar dependencias del servicio Python

```powershell
cd PronunciationAssestment/backend
pip install -r requirements.txt
```

Dependencias principales:
- `fastapi`, `uvicorn` — servidor HTTP
- `faster-whisper` — ASR local (transcripción)
- `phonemizer` — pronunciación esperada
- `ffmpeg` — normalización de audio (debe estar instalado en el sistema)

> **Nota:** `faster-whisper` descarga el modelo `tiny` o `base` automáticamente en la primera ejecución (~500 MB).

---

## 5. Arrancar los servicios

Se necesitan **tres terminales** en paralelo.

### Terminal 1 — Servicio Python (evaluación de pronunciación)

```powershell
cd PronunciationAssestment/backend
python -m app.main
```

Escucha en `http://127.0.0.1:8000`.
Swagger UI disponible en `http://127.0.0.1:8000/docs`.

### Terminal 2 — Backend Express (API REST + proxy)

```powershell
cd PracticeEnglishIsa/server
$env:PRONUNCIATION_API_URL="http://127.0.0.1:8000"
pnpm dev
```

Escucha en `http://127.0.0.1:3001`.
Sin la variable `PRONUNCIATION_API_URL` usa un mock interno (no requiere el servicio Python).

### Terminal 3 — Frontend Vite (React)

```powershell
cd PracticeEnglishIsa
pnpm dev
```

Escucha en `http://127.0.0.1:5173`.

---

## 6. Verificar que todo funciona

```powershell
# Backend Express
curl http://127.0.0.1:3001/api/health
# → {"ok":true,"data":{"status":"healthy"}}

# Backend Python
curl http://127.0.0.1:8000/health
# → {"status":"ok"}

# Frontend
curl -o NUL http://127.0.0.1:5173
# → 200 OK
```

---

## 7. Probar el flujo completo

1. Abrir `http://127.0.0.1:5173` en el navegador.
2. Seleccionar una categoría (ej. Animales).
3. Seleccionar una frase (ej. "The cat is sleeping.").
4. Presionar **Escuchar** → oír la frase con TTS del navegador.
5. Presionar **Ver significado** → ver traducción + palabras clave.
6. Presionar **Repetir** → ver "Ahora dilo en voz alta".
7. Presionar **Grabar** → hablar, presionar **Detener**.
8. Presionar **Evaluar pronunciación** → enviar audio al servicio Python.
9. Ver el score global + feedback.

---

## 8. Variables de entorno

| Variable | Dónde | Obligatoria | Descripción |
|----------|-------|-------------|-------------|
| `PRONUNCIATION_API_URL` | Express (`:3001`) | No | URL del servicio Python. Si no se define, usa mock. |
| `MERRIAM_WEBSTER_KEY` | Express (`:3001`) | No | API key de Merriam-Webster. Si no se define, usa mock. |
| `PORT` | Express (`:3001`) | No | Puerto del backend Express (default `3001`). |

---

## 9. Estructura de puertos

| Servicio | Puerto | URL |
|----------|--------|-----|
| Frontend Vite | 5173 | `http://127.0.0.1:5173` |
| Backend Express | 3001 | `http://127.0.0.1:3001` |
| Python FastAPI | 8000 | `http://127.0.0.1:8000` |

El frontend usa el proxy de Vite (`/api` → `:3001`). El backend Express redirige a `:8000` cuando `PRONUNCIATION_API_URL` está definida.

---

## 10. Modo sin el servicio Python

Si solo se quiere probar el frontend + backend Express sin el servicio pesado:

```powershell
cd PracticeEnglishIsa/server
pnpm dev        # Sin PRONUNCIATION_API_URL → usa mock
cd ..
pnpm dev        # Frontend
```

El botón "Evaluar pronunciación" devuelve un score simulado (no requiere Python, faster-whisper ni ffmpeg).
