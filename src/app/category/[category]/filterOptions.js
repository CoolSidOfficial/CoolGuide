// Discover questions per category, generated from the shared recommender schema
// (src/lib/schema/categories.json, synced from ml_backend). Do not hand-edit
// options here: change the schema in ml_backend and run `npm run sync-schema`.
import { SCHEMA, questionsFor } from "@/lib/schema";

const filterOptions = Object.fromEntries(
  Object.keys(SCHEMA.categories).map((slug) => [
    slug,
    { options: Object.fromEntries(questionsFor(slug).map((q) => [q.key, q.options])) },
  ])
);

export default filterOptions;
