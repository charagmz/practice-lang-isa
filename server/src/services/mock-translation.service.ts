import type { TranslationService, TranslationResult } from "./interfaces/translation.service.interface.js";

const mockDb: Record<string, TranslationResult> = {
  "The cat is sleeping.": {
    translatedText: "El gato está durmiendo.",
    keywords: [
      { word: "cat", translation: "gato" },
      { word: "sleeping", translation: "durmiendo" },
    ],
  },
  "The dog is under the table.": {
    translatedText: "El perro está debajo de la mesa.",
    keywords: [
      { word: "dog", translation: "perro" },
      { word: "table", translation: "mesa" },
    ],
  },
  "The bird is flying.": {
    translatedText: "El pájaro está volando.",
    keywords: [
      { word: "bird", translation: "pájaro" },
      { word: "flying", translation: "volando" },
    ],
  },
  "I have a pet fish.": {
    translatedText: "Tengo un pez mascota.",
    keywords: [
      { word: "pet", translation: "mascota" },
      { word: "fish", translation: "pez" },
    ],
  },
  "The rabbit eats a carrot.": {
    translatedText: "El conejo come una zanahoria.",
    keywords: [
      { word: "rabbit", translation: "conejo" },
      { word: "carrot", translation: "zanahoria" },
    ],
  },
  "This is my house.": {
    translatedText: "Esta es mi casa.",
    keywords: [
      { word: "house", translation: "casa" },
    ],
  },
  "The lamp is on the table.": {
    translatedText: "La lámpara está sobre la mesa.",
    keywords: [
      { word: "lamp", translation: "lámpara" },
      { word: "table", translation: "mesa" },
    ],
  },
  "I sleep in my bed.": {
    translatedText: "Duermo en mi cama.",
    keywords: [
      { word: "sleep", translation: "dormir" },
      { word: "bed", translation: "cama" },
    ],
  },
  "The door is open.": {
    translatedText: "La puerta está abierta.",
    keywords: [
      { word: "door", translation: "puerta" },
      { word: "open", translation: "abierta" },
    ],
  },
  "I sit on the chair.": {
    translatedText: "Me siento en la silla.",
    keywords: [
      { word: "sit", translation: "sentarse" },
      { word: "chair", translation: "silla" },
    ],
  },
  "I like apples.": {
    translatedText: "Me gustan las manzanas.",
    keywords: [
      { word: "like", translation: "gustar" },
      { word: "apples", translation: "manzanas" },
    ],
  },
  "I want to eat a snack.": {
    translatedText: "Quiero comer un snack.",
    keywords: [
      { word: "want", translation: "querer" },
      { word: "eat", translation: "comer" },
    ],
  },
  "The milk is cold.": {
    translatedText: "La leche está fría.",
    keywords: [
      { word: "milk", translation: "leche" },
      { word: "cold", translation: "fría" },
    ],
  },
  "I drink water.": {
    translatedText: "Bebo agua.",
    keywords: [
      { word: "drink", translation: "beber" },
      { word: "water", translation: "agua" },
    ],
  },
  "The bread is on the plate.": {
    translatedText: "El pan está en el plato.",
    keywords: [
      { word: "bread", translation: "pan" },
      { word: "plate", translation: "plato" },
    ],
  },
  "This is my pencil.": {
    translatedText: "Este es mi lápiz.",
    keywords: [
      { word: "pencil", translation: "lápiz" },
    ],
  },
  "I read a book.": {
    translatedText: "Leo un libro.",
    keywords: [
      { word: "read", translation: "leer" },
      { word: "book", translation: "libro" },
    ],
  },
  "The teacher is nice.": {
    translatedText: "La maestra es amable.",
    keywords: [
      { word: "teacher", translation: "maestra" },
      { word: "nice", translation: "amable" },
    ],
  },
  "I write with a crayon.": {
    translatedText: "Escribo con un crayón.",
    keywords: [
      { word: "write", translation: "escribir" },
      { word: "crayon", translation: "crayón" },
    ],
  },
  "The chair is blue.": {
    translatedText: "La silla es azul.",
    keywords: [
      { word: "chair", translation: "silla" },
      { word: "blue", translation: "azul" },
    ],
  },
  "I want to go to the park.": {
    translatedText: "Quiero ir al parque.",
    keywords: [
      { word: "want", translation: "querer" },
      { word: "park", translation: "parque" },
    ],
  },
  "May I go to the bathroom, please?": {
    translatedText: "¿Puedo ir al baño, por favor?",
    keywords: [
      { word: "bathroom", translation: "baño" },
      { word: "please", translation: "por favor" },
    ],
  },
  "I am happy today.": {
    translatedText: "Estoy feliz hoy.",
    keywords: [
      { word: "happy", translation: "feliz" },
      { word: "today", translation: "hoy" },
    ],
  },
  "Please help me.": {
    translatedText: "Por favor, ayúdame.",
    keywords: [
      { word: "help", translation: "ayudar" },
    ],
  },
  "Thank you very much.": {
    translatedText: "Muchas gracias.",
    keywords: [
      { word: "thank you", translation: "gracias" },
    ],
  },
};

export class MockTranslationService implements TranslationService {
  async translate(phrase: string): Promise<TranslationResult> {
    const result = mockDb[phrase];
    if (result) return result;

    return {
      translatedText: `[translation for: ${phrase}]`,
      keywords: [],
    };
  }
}
