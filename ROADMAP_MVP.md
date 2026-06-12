# Roadmap MVP - Practice English Isa

Este documento guarda las funcionalidades candidatas para el MVP. Cada funcionalidad fue revisada y aprobada antes de quedar en este listado.

## Funcionalidades Aprobadas

## Criterio de implementacion

Las funcionalidades aprobadas deben crecer de forma incremental sobre la experiencia principal de practica. No deben convertirse en pantallas o modulos aislados salvo que exista una razon clara mas adelante.

La pantalla principal del MVP debe evolucionar desde:

```txt
Seleccionar frase -> ver apoyo visual -> escuchar -> repetir
```

Esto significa que la biblioteca de frases, el modo "Escuchar y repetir" y las tarjetas visuales deben integrarse en una misma experiencia inicial.

### 1. Biblioteca de frases por nivel

**Objetivo:** tener un conjunto pequeno de frases en ingles organizadas por dificultad, para que Isa no dependa de escribir texto manualmente cada vez.

**Por que aporta al MVP:** convierte la PoC en una experiencia usable para practicar sin que un adulto tenga que escribir cada frase manualmente.

**Alcance minimo:**

- Lista de frases nivel A1.
- Categorias simples:
  - Animales.
  - Casa.
  - Comida.
  - Escuela.
  - Frases cotidianas en casa.
- Boton para seleccionar una frase.
- La frase seleccionada se puede escuchar con el TTS actual del navegador.

**Ejemplos de frases:**

- The cat is sleeping.
- I like apples.
- This is my pencil.
- The dog is under the table.
- I want to go to the park.
- I want to eat a snack.
- May I go to the bathroom, please?

**Fuera del alcance inicial:**

- Generacion automatica con OpenAI.
- Adaptacion dinamica segun progreso.
- Historias largas.

### 2. Modo "Escuchar y repetir"

**Objetivo:** que Isa no solo escuche la frase, sino que tenga una accion clara despues: repetirla en voz alta.

**Por que aporta al MVP:** empieza a construir el habito de practica oral sin integrar todavia servicios de evaluacion de pronunciacion. Es el puente natural entre escuchar y, mas adelante, medir pronunciacion.

**Alcance minimo:**

- Mostrar una frase seleccionada.
- Boton `Escuchar`.
- Boton `Repetir`.
- Al presionar `Repetir`, mostrar una indicacion visual tipo "Ahora dilo en voz alta".
- No grabar audio todavia.
- No evaluar pronunciacion todavia.

**Fuera del alcance inicial:**

- Grabacion real.
- Puntuacion de pronunciacion.
- Errores por palabra.

### 3. Tarjetas visuales con imagen

**Objetivo:** acompanar cada frase con una imagen sencilla que ayude a Isa a entender el significado sin depender siempre de traduccion al espanol.

**Por que aporta al MVP:** para una nina de 7 anos, la imagen hace que la frase sea mas memorable y reduce la carga de lectura. Tambien acerca la app a una experiencia mas infantil y menos parecida a un formulario.

**Alcance minimo:**

- Cada frase puede tener una imagen asociada.
- Mostrar la imagen dentro de la experiencia principal de practica.
- Usar imagenes locales o ilustraciones simples inicialmente.
- Ejemplo: para `The cat is sleeping.`, mostrar un gato durmiendo.

**Nota de integracion:** esta funcionalidad no debe implementarse como una pantalla aparte. Debe integrarse con la biblioteca de frases y el modo "Escuchar y repetir" en la pantalla principal.

**Fuera del alcance inicial:**

- Generar imagenes con IA.
- Buscar imagenes automaticamente.
- Animaciones.
- Escenas interactivas.

### 4. Traduccion o ayuda de significado

**Objetivo:** permitir que Isa entienda que significa una frase o palabra cuando lo necesite, sin convertir la experiencia en una clase de traduccion.

**Por que aporta al MVP:** ayuda a conectar sonido, texto e intencion. Es especialmente util con frases cotidianas en casa, porque Isa puede reconocer cuando usar cada frase.

**Alcance minimo:**

- Boton o control discreto tipo `Ver significado`.
- Mostrar traduccion simple de la frase completa.
- Opcionalmente, mostrar 1 o 2 palabras clave con significado.
- La ayuda debe ser opcional y no dominar la pantalla principal.

**Ejemplo:**

- `I want to eat a snack.`
- `Quiero comer un snack.`
- `want = querer`
- `eat = comer`

**Nota de integracion:** esta funcionalidad debe integrarse en la misma experiencia principal de practica, junto con seleccion de frase, apoyo visual, escucha y repeticion.

**Fuera del alcance inicial:**

- Diccionario completo.
- Definiciones infantiles automaticas.
- Pronunciacion palabra por palabra.
- Division en silabas.

### 5. Grabacion de voz

**Objetivo:** permitir que Isa grabe su voz repitiendo la frase despues de escucharla.

**Por que aporta al MVP:** es el primer paso real hacia pronunciacion. Antes de evaluar con Azure, Speechace u otro servicio, se debe validar que el flujo de grabar, detener y escucharse sea comodo para una nina.

**Alcance minimo:**

- Boton `Grabar`.
- Solicitar permiso de microfono en el navegador.
- Grabar audio corto, por ejemplo maximo 10 segundos.
- Boton `Detener`.
- Reproducir la grabacion para que Isa pueda escucharse.
- Asociar la grabacion con la frase actual.

**Nota de integracion:** esta funcionalidad debe agregarse en la pantalla principal despues del paso "Repetir", sin crear un modulo separado.

**Fuera del alcance inicial:**

- Evaluacion automatica.
- Puntuacion.
- Errores por palabra.
- Guardar grabaciones en Firebase.

### 6. Evaluacion basica de pronunciacion

**Objetivo:** enviar la grabacion de Isa a un servicio de evaluacion para obtener un resultado simple sobre que tan bien repitio la frase.

**Por que aporta al MVP:** esta funcionalidad empieza a diferenciar la app de un simple reproductor de frases. Convierte la practica en un ciclo de aprendizaje: escuchar, repetir, recibir feedback e intentar de nuevo.

**Proveedor sugerido para MVP:**

- Azure Pronunciation Assessment.

**Alcance minimo:**

- Tomar la frase objetivo.
- Tomar el audio grabado.
- Enviar ambos al servicio de evaluacion.
- Mostrar una puntuacion general simple.
- Mostrar un mensaje amigable segun el resultado.

**Ejemplo de resultado:**

- `Pronunciation Score: 87%`
- `Great job!`
- `Try again slowly.`

**Nota de integracion:** esta funcionalidad debe agregarse al flujo principal despues de la grabacion de voz. La experiencia debe seguir siendo una misma pantalla incremental: escuchar, repetir, grabar, evaluar.

**Fuera del alcance inicial:**

- Errores palabra por palabra.
- Feedback fonetico avanzado.
- Comparacion entre intentos.
- Reporte historico.
- Adaptacion automatica de dificultad.
