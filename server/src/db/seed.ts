import { initDb, getDb, saveDb } from "./connection.js";

const categories = [
  { name: "Animales", slug: "animals", display_order: 1 },
  { name: "Casa", slug: "house", display_order: 2 },
  { name: "Comida", slug: "food", display_order: 3 },
  { name: "Escuela", slug: "school", display_order: 4 },
  { name: "Frases cotidianas", slug: "daily", display_order: 5 },
];

const phrasesByCategory: Record<string, { text: string; level: string }[]> = {
  animals: [
    { text: "The cat is sleeping.", level: "A1" },
    { text: "The dog is under the table.", level: "A1" },
    { text: "The bird is flying.", level: "A1" },
    { text: "I have a pet fish.", level: "A1" },
    { text: "The rabbit eats a carrot.", level: "A1" },
  ],
  house: [
    { text: "This is my house.", level: "A1" },
    { text: "The lamp is on the table.", level: "A1" },
    { text: "I sleep in my bed.", level: "A1" },
    { text: "The door is open.", level: "A1" },
    { text: "I sit on the chair.", level: "A1" },
  ],
  food: [
    { text: "I like apples.", level: "A1" },
    { text: "I want to eat a snack.", level: "A1" },
    { text: "The milk is cold.", level: "A1" },
    { text: "I drink water.", level: "A1" },
    { text: "The bread is on the plate.", level: "A1" },
  ],
  school: [
    { text: "This is my pencil.", level: "A1" },
    { text: "I read a book.", level: "A1" },
    { text: "The teacher is nice.", level: "A1" },
    { text: "I write with a crayon.", level: "A1" },
    { text: "The chair is blue.", level: "A1" },
  ],
  daily: [
    { text: "I want to go to the park.", level: "A1" },
    { text: "May I go to the bathroom, please?", level: "A1" },
    { text: "I am happy today.", level: "A1" },
    { text: "Please help me.", level: "A1" },
    { text: "Thank you very much.", level: "A1" },
  ],
};

const imageForSlug: Record<string, string> = {
  animals: "animals.svg",
  house: "house.svg",
  food: "food.svg",
  school: "school.svg",
  daily: "daily.svg",
};

async function seed() {
  const db = await initDb();

  const result = db.exec("SELECT COUNT(*) AS count FROM categories");
  const count = (result[0]?.values[0]?.[0] as number) ?? 0;
  if (count > 0) {
    console.log("Database already seeded. Skipping.");
    return;
  }

  const insertCategory = db.prepare(
    "INSERT INTO categories (name, slug, display_order) VALUES ($name, $slug, $display_order)"
  );
  const insertPhrase = db.prepare(
    "INSERT INTO phrases (text, level, category_id, image_filename) VALUES ($text, $level, $category_id, $image_filename)"
  );

  for (const cat of categories) {
    insertCategory.bind({ $name: cat.name, $slug: cat.slug, $display_order: cat.display_order });
    insertCategory.run();
  }
  insertCategory.free();

  for (const cat of categories) {
    const result = db.exec(`SELECT id FROM categories WHERE slug = '${cat.slug}'`);
    const categoryId = result[0]?.values[0]?.[0] as number;
    const image = imageForSlug[cat.slug] ?? null;
    const phrases = phrasesByCategory[cat.slug] ?? [];
    for (const phrase of phrases) {
      insertPhrase.bind({ $text: phrase.text, $level: phrase.level, $category_id: categoryId, $image_filename: image });
      insertPhrase.run();
    }
  }
  insertPhrase.free();

  saveDb();
  console.log("Seed completed successfully.");
}

seed();
