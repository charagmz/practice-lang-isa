# Arquitectura — Practice English Isa (MVP)

## 1. Stack tecnológico

| Capa        | Tecnología                   | Decisión                                                  |
|-------------|------------------------------|-----------------------------------------------------------|
| Frontend    | React 19 + TypeScript + Vite | Ya implementado en la PoC.                                |
| Backend     | Node.js + Express + TypeScript | Mismo lenguaje que el frontend, curva baja, ecosistema maduro. |
| Base de datos | SQLite (better-sqlite3)    | Sin servidor, cero instalación, archivo local. Ideal para MVP. |
| API         | REST                         | Simple, predecible, fácil de documentar.                  |
| Imágenes    | Archivos locales en el repo  | PNG/SVG dentro de `src/assets/images/`. Sin dependencia externa. |

## 2. Diagrama de contexto

```
+---------+        REST/JSON         +--------------+       HTTP       +------------------+
| Browser | <──────────────────────> |  Express     +────────────────> | Merriam-Webster  |
| (React) |                          |  + SQLite    |                  | (mock por ahora) |
+---------+                          +--------------+                  +------------------+
     │                                   │    │
     │                                   │    +────────────────────> +---------------------------+
     │                                   │                           | Pronunciation Assessment   |
     │                                   │                           | (FastAPI Python :8000)     |
     │                                   │                           +---------------------------+
     │
     └── Web Speech API (TTS local del navegador)
     └── MediaRecorder API (grabación de voz, feature 5)
```

- El frontend usa **SpeechSynthesis** directamente (no pasa por backend).
- La **grabación** (feature 5) se hace con `MediaRecorder` en el cliente.
- La **traducción** (feature 4) se delega al backend.
- La **evaluación de pronunciación** (feature 6) se delega al backend. Por defecto usa un mock. Si se define `PRONUNCIATION_API_URL`, redirige al servicio Python de evaluación.

## 3. Estructura del proyecto

```
practice-english-isa/
├── src/                          # Frontend (React)
│   ├── components/
│   │   ├── PhraseSelector/       # Feature 1: selección de frases por nivel/categoría
│   │   ├── PhraseCard/           # Feature 3: tarjeta visual con imagen + frase
│   │   ├── AudioPlayer/          # Feature 2: botones Escuchar / Repetir
│   │   ├── TranslationHelp/      # Feature 4: ayuda de significado
│   │   ├── VoiceRecorder/        # Feature 5: grabación con micrófono
│   │   └── EvaluationResult/     # Feature 6: puntuación y feedback
│   ├── services/
│   │   ├── api.ts                # Cliente HTTP para el backend
│   │   ├── speech.ts             # Wrapper de SpeechSynthesis
│   │   └── recorder.ts           # Wrapper de MediaRecorder
│   ├── types/
│   │   └── index.ts              # Interfaces compartidas
│   ├── assets/images/            # Imágenes locales para tarjetas visuales
│   ├── App.tsx                   # Orquestador principal
│   ├── main.tsx
│   └── styles.css
│
├── server/                       # Backend (Express + TypeScript)
│   ├── src/
│   │   ├── routes/
│   │   │   ├── phrases.routes.ts
│   │   │   ├── categories.routes.ts
│   │   │   ├── translation.routes.ts
│   │   │   ├── recordings.routes.ts
│   │   │   └── evaluation.routes.ts
│   │   ├── controllers/
│   │   │   ├── phrases.controller.ts
│   │   │   ├── categories.controller.ts
│   │   │   ├── translation.controller.ts
│   │   │   ├── recordings.controller.ts
│   │   │   └── evaluation.controller.ts
│   │   ├── services/
│   │   │   ├── interfaces/
│   │   │   │   ├── translation.service.interface.ts
│   │   │   │   └── pronunciation.service.interface.ts
│   │   │   ├── merriam-webster.service.ts
│   │   │   └── pronunciation.service.ts  # Placeholder
│   │   ├── db/
│   │   │   ├── connection.ts     # Inicializa SQLite
│   │   │   ├── seed.ts           # Datos iniciales de frases y categorías
│   │   │   └── migrations/       # Scripts de migración (futuro)
│   │   ├── models/
│   │   │   └── index.ts          # Tipos/Modelos
│   │   └── index.ts              # Entry point del servidor
│   ├── data/
│   │   └── practice-english.db   # Archivo SQLite (generado)
│   ├── tsconfig.json
│   └── package.json
│
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── ARCHITECTURE.md
```

## 4. Modelo de datos (SQLite)

### Tabla `categories`

| Columna       | Tipo    | Descripción                    |
|---------------|---------|--------------------------------|
| id            | INTEGER | PK, autoincrement              |
| name          | TEXT    | Nombre (ej. "Animales")        |
| slug          | TEXT    | Identificador único (ej. "animals") |
| display_order | INTEGER | Orden de aparición             |

### Tabla `phrases`

| Columna         | Tipo    | Descripción                                   |
|-----------------|---------|-----------------------------------------------|
| id              | INTEGER | PK, autoincrement                             |
| text            | TEXT    | Frase en inglés (ej. "The cat is sleeping.")  |
| level           | TEXT    | Nivel: "A1", "A2"                             |
| category_id     | INTEGER | FK → categories.id                            |
| image_filename  | TEXT    | Nombre del archivo de imagen (nullable)       |
| translation     | TEXT    | Traducción al español (nullable, cache local) |
| keywords        | TEXT    | JSON con palabras clave [{word, translation}] |

### Tabla `recordings` (futuro, feature 5)

| Columna     | Tipo    | Descripción                           |
|-------------|---------|---------------------------------------|
| id          | INTEGER | PK, autoincrement                     |
| phrase_id   | INTEGER | FK → phrases.id                       |
| audio_path  | TEXT    | Ruta al archivo de audio              |
| duration_ms | INTEGER | Duración en milisegundos              |
| created_at  | TEXT    | ISO 8601                              |

### Esquema SQL

```sql
CREATE TABLE categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  display_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE phrases (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  text TEXT NOT NULL,
  level TEXT NOT NULL DEFAULT 'A1',
  category_id INTEGER NOT NULL,
  image_filename TEXT,
  translation TEXT,
  keywords TEXT, -- JSON array
  FOREIGN KEY (category_id) REFERENCES categories(id)
);

CREATE TABLE recordings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  phrase_id INTEGER NOT NULL,
  audio_path TEXT NOT NULL,
  duration_ms INTEGER,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (phrase_id) REFERENCES phrases(id)
);
```

## 5. API REST (endpoints)

| Método | Ruta                              | Descripción                                     | MVP |
|--------|-----------------------------------|-------------------------------------------------|-----|
| GET    | /api/phrases                      | Lista frases. Query: `?category=animals&level=A1` | Sí  |
| GET    | /api/phrases/:id                  | Frase individual con imagen                     | Sí  |
| GET    | /api/phrases/:id/translation      | Traducción completa + palabras clave            | Sí  |
| GET    | /api/categories                   | Lista todas las categorías                      | Sí  |
| POST   | /api/evaluate-pronunciation       | Envía audio + frase, devuelve puntuación        | Sí  |
| POST   | /api/recordings                   | Guarda una grabación (para reproducir después)  | No  |

### Formato de respuesta estándar

```json
{
  "ok": true,
  "data": { ... }
}
```

```json
{
  "ok": false,
  "error": "mensaje de error"
}
```

## 6. Interfaces para servicios externos

### TranslationService (feature 4)

Se define como interfaz para poder cambiar de proveedor (Merriam-Webster, DeepL, Azure Translator, etc.).

```typescript
// server/src/services/interfaces/translation.service.interface.ts

export interface Keyword {
  word: string;
  translation: string;
}

export interface TranslationResult {
  translatedText: string;
  keywords: Keyword[];
}

export interface TranslationService {
  translate(phrase: string): Promise<TranslationResult>;
}
```

**Implementación inicial:** `MerriamWebsterService` que:
1. Busca la frase completa o palabra por palabra en la API de Merriam-Webster.
2. Cachea el resultado en la columna `translation` y `keywords` de la tabla `phrases`.

### PronunciationEvaluationService (feature 6)

```typescript
// server/src/services/interfaces/pronunciation.service.interface.ts

export interface WordScore {
  word: string;
  accuracyScore: number;
}

export interface EvaluationResult {
  overallScore: number;        // 0–100
  feedback: string;            // "Great job!" / "Try again" / etc.
  wordScores?: WordScore[];
}

export interface PronunciationEvaluationService {
  evaluate(phrase: string, audioBuffer: Buffer): Promise<EvaluationResult>;
}
```

**Implementación inicial:** Placeholder que devuelve una puntuación simulada. Más adelante se conectará a Azure Pronunciation Assessment, Speechace, etc.

## 7. Flujos de las funcionalidades MVP

### Feature 1: Biblioteca de frases por nivel

```
[App] → GET /api/categories → renderiza categorías
      → GET /api/phrases?category=X&level=A1 → renderiza lista de frases
      → usuario selecciona una frase → se muestra en PhraseCard
```

### Feature 2: Escuchar y repetir

```
[AudioPlayer] → usuario presiona "Escuchar"
              → SpeechSynthesis.speak(phrase)
              → usuario presiona "Repetir"
              → mensaje visual "Ahora dilo en voz alta"
```

### Feature 3: Tarjetas visuales

```
[PhraseCard] → muestra image_filename (src/assets/images/{filename})
             → muestra phrase.text
             → integrado con PhraseSelector y AudioPlayer
```

### Feature 4: Traducción

```
[TranslationHelp] → usuario presiona "Ver significado"
                  → GET /api/phrases/:id/translation
                  → muestra translatedText + keywords
                  → (cachea en DB para próximas visitas)
```

### Feature 5: Grabación de voz

```
[VoiceRecorder] → usuario presiona "Grabar"
                → MediaRecorder API (permiso de micrófono)
                → graba hasta 10s o hasta "Detener"
                → reproduce grabación localmente
```

### Feature 6: Evaluación de pronunciación

```
[VoiceRecorder] → graba audio
[EvaluationResult] → POST /api/evaluate-pronunciation
                   → body: { phraseId, audioBlob }
                   → response: { overallScore, feedback }
                   → muestra puntuación y mensaje amigable
```

## 8. Convenios y reglas

1. **Cada feature nueva** se implementa en su propia carpeta `src/components/<FeatureName>/` con su componente y estilo.
2. **Los servicios externos** siempre se acceden a través de una interfaz definida en `server/src/services/interfaces/`.
3. **El frontend no llama directamente a APIs externas** (Merriam-Webster, Azure, etc.). Todo pasa por el backend.
4. **La pantalla principal** evoluciona de forma incremental: selección de frase → apoyo visual → escuchar → repetir → grabar → evaluar. No se crean pantallas separadas.
5. **Las imágenes** se almacenan en `src/assets/images/` con el nombre referenciado en `phrases.image_filename`. Deben ser ligeras (SVG ideal, PNG ≤ 50 KB).
6. **Respuestas API** usan el formato `{ ok: boolean, data?: T, error?: string }`.

## 9. Seed data inicial

```json
{
  "categories": [
    { "name": "Animales", "slug": "animals", "display_order": 1 },
    { "name": "Casa", "slug": "house", "display_order": 2 },
    { "name": "Comida", "slug": "food", "display_order": 3 },
    { "name": "Escuela", "slug": "school", "display_order": 4 },
    { "name": "Frases cotidianas", "slug": "daily", "display_order": 5 }
  ],
  "phrases": [
    { "text": "The cat is sleeping.", "level": "A1", "category": "animals" },
    { "text": "I like apples.", "level": "A1", "category": "food" },
    { "text": "This is my pencil.", "level": "A1", "category": "school" },
    { "text": "The dog is under the table.", "level": "A1", "category": "animals" },
    { "text": "I want to go to the park.", "level": "A1", "category": "daily" },
    { "text": "I want to eat a snack.", "level": "A1", "category": "food" },
    { "text": "May I go to the bathroom, please?", "level": "A1", "category": "daily" }
  ]
}
```
