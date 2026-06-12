# Practice English Isa

PoC web para validar que una nina de 7 anos pueda escuchar una frase simple en ingles desde el navegador.

## Objetivo de la PoC

Validar el flujo minimo:

```txt
Texto -> SpeechSynthesis del navegador -> audio reproducido
```

## Stack

- React
- Vite
- TypeScript
- Web Speech API (`SpeechSynthesis`)

## Como probar

Instala dependencias:

```powershell
pnpm install
```

Levanta el servidor local:

```powershell
pnpm dev
```

Abre la URL que muestra Vite, normalmente:

```txt
http://127.0.0.1:5173/
```

## Siguiente fase

- Agregar frases predefinidas por nivel.
- Sustituir la voz del navegador por ElevenLabs o Azure TTS.
- Agregar grabacion y evaluacion con Azure Pronunciation Assessment.
