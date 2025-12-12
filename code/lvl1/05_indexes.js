// Створити індекси для оптимізації пошуку постів за автором, категорією та датою

// оптимізація пошуку по автору
// пришвидшує запит, наприклад знайти 10 останніх постів, конкретного автора
db.posts.createIndex(
    { "author.user_id": 1, "created_at": -1 },
    { name: "idx_posts_author_date" }
);

// оптимізація пошуку за категорією
db.posts.createIndex(
    { "category.category_id": 1, "created_at": -1 },
    { name: "idx_posts_category_date" }
);

// оптимізація пошуку за датою
db.posts.createIndex(
    { "created_at": -1 },
    { name: "idx_posts_date_desc" }
);