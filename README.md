# Звіт з лабораторної роботи 7. Повний цикл розробки NoSQL застосунку з інтеграцією

**Виконав:** Нестерук Павло
**Група:** ІПЗ-31
**Дата виконання:** 11 грудня 2025 року

## Мета роботи

Застосувати знання роботи з NoSQL базами даних для створення повноцінного вебзастосунку, навчитися проєктувати документні схеми для реальних предметних областей, опанувати інтеграцію MongoDB з фронтенд технологіями, розвинути навички аналізу та оптимізації продуктивності документо-орієнтованих систем.

## Виконання роботи


### Рівень 1.

#### Крок 1. Спроєктувати схему документів для блог-системи з колекціями `users`, `posts`, `categories`

Окрім необхідних для реалізації колекцій, було створено додаткову колекцію `comments`, що зберігатиме повну інформацію про коментарі
``` js
// users collection
{
    _id: ObjectId,
    username: String,
    email: String,
    password_hash: String,
    role: String (enum: "author", "reader", "admin"),
    profile: {
        full_name: String,
        bio: String,
        avatar_url: String,
    },
    statistic: {
        posts_count: Number
        comments_count: Number
    },
    status: String (enum: "active", "inactive", "blocked"),
    created_at: Date
}


// posts collection
{
    _id: ObjectId,
    title: String,
    content: String,
    slug: String,
    tags: [String]
    author: {
        user_id: ObjectId,
        username: String
    },
    category: {
        category_id: ObjectId,
        category_name: String
    },
    statistic: {
        views_count: Number,
        likes_count: Number,
        comments_count: Number
    },
    status: String (enum: "draft", "published", "archived"),
    created_at: Date,
    updated_at: Date,
    published_at: Date
}

// categories collection
{
    _id: ObjectId,
    name: String,
    slug: String,
    description: String,
    statistic: {
        posts_count: Number
    },
    created_at: Date
}

// comments collection
{
    _id: ObjectId,
    post_id: ObjectId,
    content: String,
    author: {
        user_id: ObjectId,
        username: String
    },
    statistic: {
        likes_count: Number
    },
    created_at: Date
}
```

#### Крок 2. Створити колекції з валідацією схеми для забезпечення цілісності даних

```js
use blog;

db.createCollection("users", {
    validator: {
        $jsonSchema:{
            bsonType: "object",
            required: ["username", "email", "password_hash", "role", "profile", "statistic", "status", "created_at"],
            properties: {
                username: { bsonType: "string" },
                email: {
                    bsonType: "string",
                    pattern: "^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$"
                },
                password_hash: {
                    bsonType: "string",
                    minLength: 64
                },
                role: { enum: ["author", "reader", "admin"] },
                profile: {
                    bsonType: "object",
                    required: ["full_name", "bio"],
                    properties: {
                        full_name: { bsonType: "string" },
                        bio: { bsonType: "string" },
                        avatar_url: { bsonType: "string" }
                    }
                },
                statistic: {
                    bsonType: "object",
                    required: ["posts_count", "comments_count"],
                    properties: {
                        posts_count: { bsonType: "int", minimum: 0},
                        comments_count: { bsonType: "int", minimum: 0 }
                    }
                },
                status: { enum: ["active", "inactive", "blocked"] },
                created_at: { bsonType: "date" }
            }
        }
    }
});

db.createCollection("posts", {
    validator: {
        $jsonSchema: {
            bsonType: "object",
            required: ["title", "content", "slug", "author", "category", "status", "created_at", "updated_at", "published_at"],
            properties: {
                title: { bsonType: "string" },
                content: { bsonType: "string" },
                slug: {bsonType: "string", pattern: "^[a-z0-9-]+$"},
                tags: {
                    bsonType: "array",
                    items: { bsonType: "string" }
                },
                author: {
                    bsonType: "object",
                    required: ["user_id", "username"],
                    properties: {
                        user_id: { bsonType: "objectId" },
                        username: { bsonType: "string" }
                    }
                },
                category: {
                    bsonType: "object",
                    required: ["category_id", "category_name"],
                    properties: {
                        category_id: { bsonType: "objectId" },
                        category_name: { bsonType: "string" }
                    }
                },
                statistic: {
                    bsonType: "object",
                    required: ["views_count", "likes_count", "comments_count"],
                    properties: {
                        views_count: { bsonType: "int", minimum: 0 },
                        likes_count: { bsonType: "int", minimum: 0 },
                        comments_count: { bsonType: "int", minimum: 0 }
                    }
                },
                status: { enum: ["draft", "published", "archived"] },
                created_at: { bsonType: "date" },
                updated_at: { bsonType: "date" },
                published_at: { bsonType: "date" }
            }
        }
    }
});

db.createCollection("categories", {
    validator: {
        $jsonSchema: {
            bsonType: "object",
            required: ["name", "slug", "statistic", "created_at"],
            properties: {
                name: { bsonType: "string" },
                slug: { bsonType: "string", pattern: "^[a-z0-9-]+$" },
                description: { bsonType: "string" },
                statistic: {
                    bsonType: "object",
                    required: ["posts_count"],
                    properties: {
                        posts_count: { bsonType: "int", minimum: 0}
                    }
                }, 
                created_at: { bsonType: "date" }
            }
        }
    }
});

db.createCollection("comments", {
    validator: {
        $jsonSchema: {
            bsonType: "object",
            required: ["post_id", "content", "author", "statistic", "created_at"],
            properties: {
                post_id: { bsonType: "objectId" },
                content: { bsonType: "string" },
                author: {
                    bsonType: "object",
                    required: ["user_id", "username"],
                    properties: {
                        user_id: { bsonType: "objectId" },
                        username: { bsonType: "string" }
                    }
                },
                statistic: {
                    bsonType: "object",
                    required: ["likes_count"],
                    properties: {
                        likes_count: { bsonType: "int", minimum: 0}
                    }
                },
                created_at: { bsonType: "date" }
                
            }
        }
    }
});

// створення індексів для унікальності полів
db.users.createIndex({email: 1}, {unique: true});
db.users.createIndex({username: 1}, {unique: true});
db.posts.createIndex({slug: 1}, {unique: true});
db.categories.createIndex({slug: 1}, {unique: true});
```

#### Крок 3. Заповнити базу даних реалістичними даними

1) Генерація 20 користувачів

```js
var dummyHash = "5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8"; // 64 chars

var usersData = [
  // --- ADMINS (2) ---
  {
    username: "admin_main",
    email: "admin.main@techblog.com",
    password_hash: dummyHash,
    role: "admin",
    profile: { full_name: "Oleksandr Admin", bio: "Root administrator", avatar_url: "/avatars/admin1.png" },
    statistic: { posts_count: 0, comments_count: 0 },
    status: "active",
    created_at: new Date("2023-01-01T10:00:00Z")
  },
  {
    username: "moderator_kate",
    email: "kate.mod@techblog.com",
    password_hash: dummyHash,
    role: "admin",
    profile: { full_name: "Kateryna Mod", bio: "Content policy enforcer", avatar_url: "/avatars/kate.png" },
    statistic: { posts_count: 0, comments_count: 0 },
    status: "active",
    created_at: new Date("2023-01-15T12:00:00Z")
  },

  // ...

];

db.users.insertMany(usersData);
```

2) Генерація 10 категорій
```js
var categoriesData = [
  {
    name: "Web Development",
    slug: "web-development",
    description: "All about frontend, backend and fullstack.",
    statistic: { posts_count: 0 },
    created_at: new Date("2023-01-01T00:00:00Z")
  },
  {
    name: "Data Science",
    slug: "data-science",
    description: "Machine Learning, AI, and Big Data topics.",
    statistic: { posts_count: 0 },
    created_at: new Date("2023-01-02T00:00:00Z")
  },
  
  // ...

];

db.categories.insertMany(categoriesData);
```

3) Генерація 50 постів та 200 коментарів
```js
// запускати лише після попереднього створення користувачів та категорій

// знаходимо всіх користувачів, користувачів з роллю автор та категорії
// переводимо їх у масив 
var users = db.users.find().toArray();
var authors = db.users.find({ role: "author" }).toArray();
var categories = db.categories.find().toArray();

if (users.length === 0 || categories.length === 0) {
    print("Error: Спочатку запустіть скрипти створення користувачів та категорій!");
    quit();
}

if (authors.length === 0) {
    print("Error: Не знайдено користувачів з роллю 'author'.");
    quit();
}

// отримання рандомного числа в проміжку min, max
function getRandomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

// отримання рандомного елементу із масиву
function getRandomElement(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

// dummy дані
var subjects = ["MongoDB", "Microservices", "Node.js", "System Design", "Cloud Native", "Kubernetes", "GraphQL", "Redis"];
var actions = ["Guide", "Tutorial", "Best Practices", "Deep Dive", "vs SQL", "Optimization", "Security", "Architecture"];
var lorem = "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vivamus lacinia odio vitae vestibulum vestibulum.";



// ------------- генеруємо 50 постів за допомогою циклу ------------- 

print("Генеруємо 50 постів...");
var posts = [];
for (var i = 1; i <= 50; i++) {

    // отримуємо рандомних користувача та категорію та генеруємо заголовок 
    var author = getRandomElement(authors);
    var category = getRandomElement(categories);
    var title = getRandomElement(subjects) + " " + getRandomElement(actions) + " Part " + i;
    
    posts.push({
        _id: new ObjectId(),
        title: title,
        slug: title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
        content: lorem.repeat(3),
        tags: [category.slug, "tech", "learning"],
        // Subset Pattern: Копіюємо дані автора
        author: {
            user_id: author._id,
            username: author.username
        },
        // Subset Pattern: Копіюємо дані категорії
        category: {
            category_id: category._id,
            category_name: category.name
        },
        // Computed Pattern: Початкова статистика (comments_count = 0)
        statistic: {
            views_count: getRandomInt(50, 5000),
            likes_count: getRandomInt(0, 500),
            comments_count: 0 
        },
        status: "published",
        created_at: new Date(),
        updated_at: new Date(),
        published_at: new Date()
    });
}
db.posts.insertMany(posts);
print("Пости успішно створено.");



// ------------- генеруємо 200 коментарів циклом -------------

print("Генеруємо 200 коментарів...");

var comments = [];
var savedPosts = db.posts.find().toArray(); // Отримуємо ID щойно створених постів

for (var j = 0; j < 200; j++) {
    var post = getRandomElement(savedPosts);
    var commentator = getRandomElement(users); // Коментувати може будь-хто
    
    comments.push({
        // Parent Referencing: Посилання на пост
        post_id: post._id,
        content: "Awesome article! Thanks for sharing. " + getRandomInt(1, 100),
        // Subset Pattern: Дані автора коментаря
        author: {
            user_id: commentator._id,
            username: commentator.username,
            avatar_url: commentator.profile.avatar_url || ""
        },
        statistic: {
            likes_count: getRandomInt(0, 50)
        },
        created_at: new Date()
    });
}
db.comments.insertMany(comments);
print("Коментарі успішно створено.");


// ------------- оновлюємо статистику користувачів -------------
print("Оновлюємо статистику...");


// оновлюємо comments_count для кожного посту
// групуємо всі коментарі по полю post_id (id посту) та рахуємо їхню кількість
var postCommentStats = db.comments.aggregate([
    { $group: { _id: "$post_id", count: { $sum: 1 } } }
]).toArray();

// створюємо масив наказів (запитів на оновлення даних) за допомогою .map
// та зберігаємо це все у масив 
var postOps = postCommentStats.map(stat => ({
    updateOne: {
        filter: { _id: stat._id },
        update: { $set: { "statistic.comments_count": stat.count } }
    }
}));
// якщо є що оновлювати, то запускаємо масове виконання за допомогою bulkWrite
if (postOps.length > 0) db.posts.bulkWrite(postOps);


// оновлюємо comments_count для користувачів
var userCommentStats = db.comments.aggregate([
    { $group: { _id: "$author.user_id", count: { $sum: 1 } } }
]).toArray();

var userCommentOps = userCommentStats.map(stat => ({
    updateOne: {
        filter: { _id: stat._id },
        update: { $set: { "statistic.comments_count": stat.count } }
    }
}));
if (userCommentOps.length > 0) db.users.bulkWrite(userCommentOps);


// оновлюємо post_count для авторів 
var userPostStats = db.posts.aggregate([
    { $group: { _id: "$author.user_id", count: { $sum: 1 } } }
]).toArray();

var userPostOps = userPostStats.map(stat => ({
    updateOne: {
        filter: { _id: stat._id },
        update: { $set: { "statistic.post_count": stat.count } }
    }
}));
if (userPostOps.length > 0) db.users.bulkWrite(userPostOps);


// оновлюємо post_count для категорій
var categoryStats = db.posts.aggregate([
    { $group: { _id: "$category.category_id", count: { $sum: 1 } } }
]).toArray();

var catOps = categoryStats.map(stat => ({
    updateOne: {
        filter: { _id: stat._id },
        update: { $set: { "statistic.post_count": stat.count } }
    }
}));
if (catOps.length > 0) db.categories.bulkWrite(catOps);

print("Вся статистика успішно синхронізована!");
```

#### Крок 4. Розробити агрегаційні запити для

1) Топ 10 авторів за кількістю постів
```js
db.posts.aggregate([
    {
        $group: {
            _id: "$author.user_id",
            username: { $first: "$author.username" },
            real_post_count: { $sum: 1 }
        }
        
    },
    { $sort: {real_post_count: -1 } },
    { $limit: 10 },
    { 
        $project: {
            _id: 0,
            username: 1,
            published_posts: "$real_post_count"
        } 
    }
]);
```

2) Популярні категорії за кількістю постів
```js
db.posts.aggregate([
    {
        $group: {
            _id: "$category.category_id",
            name: { $first: "$category.category_name" },
            post_count: { $sum: 1 }
        }
    },
    { $sort: { post_count: -1 } },
    { $limit: 5 },
    {
        $project: {
            _id: 0,
            name: 1,
            related_posts: "$post_count"
        }
    }
]);
```

3) Статистика коментарів (загальна, середня на пост)
```js
db.posts.aggregate([
    {
        $group: {
            _id: null,
            avgForPost: { $avg: "$statistic.comments_count" },
            totalComments: {$sum : "$statistic.comments_count" },
            minComments: { $min: "$statistic.comments_count" },
            maxComments: { $max: "$statistic.comments_count" }
        }
    },
    {
        $project: {
            _id: 0,
            "Average Comments per Post": "$avgForPost",
            "Total Comments in Blog": "$totalComments",
            "Range": { $concat: [{ $toString: "$minComments" }, " - ", { $toString: "$maxComments" }] }
        }
    }
]);
```

#### Крок 5. Створити індекси для оптимізації пошуку постів за автором, категорією та датою
```js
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
```

#### Крок 6. Реалізувати простий HTML інтерфейс з JavaScript для відображення списку постів та детальної інформації


1) Установка необхідних бібліотек для роботи сервера Node.js
```bash
npm init -y

npm install express mongoose cors
```


2) Створення простого `server.js` із декількома api-endpoints
```js
// код сервера, що обслуговуватиме підлкючення до бази даних та передачу результатів до html файлу
// сервер написаний на node.js, з використанням бібліотек 
// express (створення серверу), mongoose (підключення до бд) та cors (дозволити html-шаблону комунікацію із сервером)


const express = require('express');     // підключення бібліотеки express
const mongoose = require('mongoose');   // підключення бібліотеки mongoose
const cors = require('cors');   // підключення бібліотеки cors
const path = require('path');

const app = express();  // ініціалізація додатку
app.use(cors());    // включення використання cors для серверу
app.use(express.json());    // дозволяє серверу розуміти json

// підключення до бази даних
mongoose.connect('mongodb://localhost:27017/blog')
    .then(() => console.log('Connection successfull!')) // якщо підключення успішне
    .catch(err => console.error('Connection error: ', err)); // якщо не вдалося підключитися

// опис структури документу з яким збираємося працювати
// не обов'язково прописувати всі існуючі поля, а лише ті, що потрібні
const PostSchema = new mongoose.Schema({
    title: String,
    content: String,
    slug: String,
    tags: [String],
    author: {
        username: String
    },
    category: {
        category_id: mongoose.Schema.Types.ObjectId,
        category_name: String
    },
    statistic: {
        views_count: Number,
        likes_count: Number,
        comments_count: Number
    },
    published_at: Date
});


const CommentSchema = new mongoose.Schema({
    post_id: mongoose.Schema.Types.ObjectId,
    content: String,
    author: {
        username: String
    },
    statistic: {
        likes_count: Number
    },
    created_at: Date
});

const CategorySchema = new mongoose.Schema({
    slug: String,
    description: String,
    statistic: {
        posts_count: Number
    },
    created_at: Date
});


// створення моделей, через який ми будемо робити запити
const Post = mongoose.model('Post', PostSchema); 
const Comment = mongoose.model('Comment', CommentSchema);
const Category = mongoose.model('Category', CategorySchema); 

// створюємо маршрут для отримання всіх постів
app.get('/api/posts/', async(req, res) => {
    try {
        const posts = await Post.aggregate([
            {$match: {status: "published"}},
            {$sort: {published_at: -1}},
            {$limit: 8},
            {
                $lookup: {
                    from: "categories",
                    localField: "category.category_id",
                    foreignField: "_id",
                    as: "category_details"
                }
            },
            {$unwind: "$category_details"},
            {
                $addFields: {
                    "category.slug": "$category_details.slug"
                }
            },
            {
                $project: {
                    "category_details": 0
                }
            }

        ]);
        res.json(posts);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// створюємо маршрут для отримання деталей конкретного посту
app.get('/api/posts/:postSlug', async(req, res) => {
    try {

        // оновлюємо лічильник переглядів
        await Post.updateOne( 
            { slug: req.params.postSlug },
            { $inc: { "statistic.views_count": 1 } }
        );
        
        const post = await Post.aggregate([
            {$match: {slug: req.params.postSlug}},
            {
                $lookup: {
                    from: "categories",
                    localField: "category.category_id",
                    foreignField: "_id",
                    as: "category_details"
                }
            },
            {$unwind: "$category_details"},
            {
                $addFields: {
                    "category.slug": "$category_details.slug"
                }
            },
            {
                $project: {
                    "category_details": 0
                }
            }
        ]);
        const comments = await Comment.find({ post_id: post[0]._id }).sort({ created_at: -1 });
        res.json({
            post: post,
            comments: comments
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

app.get('/api/category/:categorySlug', async(req, res) => {
    try{
        const catInfo = await Category.findOne({slug: req.params.categorySlug});
        const catPosts = await Post.find({ "category.category_id": catInfo._id}).sort({created_at: -1});
        res.json(catPosts);
    } catch(error) {
        res.status(500).json({message: error.message});
    }
});


app.get('/', async(req, res) => {
    res.sendFile(path.join(__dirname, '/templates/index.html'));
});

app.get('/post/:postSlug', async(req, res) => {

    res.sendFile(path.join(__dirname, '/templates/post_details.html'));
});

app.get('/category/:categorySlug', async(req, res) => {
    res.sendFile(path.join(__dirname, '/templates/category_posts.html'));
});


// запуск сервера
app.listen(3000, () => {
    console.log('Server works on http://localhost:3000');
});
```

3) Створення макету `./code/templates/index.html` для відображення всіх постів із статусом `published`
```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
    <base href="/">
    <title>Blog</title>
</head>
<body class="bg-gray-50 text-gray-800">
    <header>
        <nav class="py-6 px-6 flex justify-around items-center border-b border-gray-200">
            <a href="/" class="text-xl font-semibold">MongoDB Blog</a>
            <div class="space-x-6">
                <input class="py-1 px-2 border border-gray-500 rounded w-1/3" type="search" placeholder="Search...">
                <a href="/" class="text-lg font-semibold hover:text-gray-500">Home</a>
                <a href="#" class="text-lg font-semibold hover:text-gray-500">New post</a>
            </div>
        </nav>
    </header>

    <div class="px-6 py-6">
        <div class="m-6 px-6 py-12 bg-gray-100 rounded-xl">
            <h2 class="mb-12 text-2xl text-center">
                Latest posts
            </h2>
            <div class="grid grid-cols-4 gap-3" id="postsGrid">
                <!-- Місце де генеруються записи блоку-->
            </div>
        </div>
    </div>

    <script>
        let allPosts = [];
        
        async function loadPublishedPosts() {
            try {
                const response = await fetch('http://localhost:3000/api/posts/');
                if (!response.ok) throw new Error('Network error');
                
                allPosts = await response.json();
                renderAllPosts(allPosts);
            } catch (error) {
                alert(`Error: ${error.message}. \n\nCheck if server still running`);
            }
        }

        async function renderAllPosts(posts) {
            const grid = document.getElementById('postsGrid');
            grid.innerHTML = '';

            if (posts.length == 0){
                grid.innerHTML = '<div class="mt-12 col-span-4"><h3 class="mb-12 text-xl text-center"> No posts available...</h2></div>';
                return;
            }

            posts.forEach((post) => { // можливо потрібно індекс
                const card = createPostCard(post);
                grid.appendChild(card);
            });
        }

        function createPostCard(post) {
            const card = document.createElement('article');
            card.className = 'max-w-sm bg-white rounded-xl shadow-md overflow-hidden border border-gray-100 flex flex-col h-full';

            const imageUrl = 'https://dummyimage.com/400x300/f3fff6/00786F.png&text=Post+Image';

            const shortContent = post.content ? post.content.substring(0, 100) + '...' : 'No description';
            const date = new Date(post.published_at).toLocaleDateString('uk-UA');

            card.innerHTML = `
                <div class="group block relative">
                    <a href="/post/${post.slug}" class=" h-48 overflow-hidden">
                        <img 
                        src="${imageUrl}" 
                        alt="${post.slug}" 
                                class="w-full h-full object-cover"
                        />   
                    </a>
                    <a href="/category/${post.category.slug}">
                        <span class="absolute top-4 left-4 bg-teal-600/90 text-white text-xs font-bold px-2.5 py-1 rounded-md">
                            ${post.category.category_name}</a>
                        </span>
                    </a>
                </div>

                <div class="p-5 flex flex-col flex-grow">
                    <div class="flex items-center justify-between text-xs text-gray-500 mb-3">
                        <div class="flex items-center gap-1">
                            <span class="font-medium text-gray-900">@${post.author.username}</span>
                        </div>
                        <time datetime="${date}">
                            ${date}
                        </time>
                    </div>

                    <a href="/post/${post.slug}">
                        <h2 class="text-xl font-bold text-gray-900 mb-2 line-clamp-2">
                            ${post.title}
                        </h2>
                    </a>

                    <p class="text-gray-600 text-sm mb-4 line-clamp-3 flex-grow">
                        ${shortContent} 
                    </p>

                    <div class="flex flex-wrap gap-2 mb-4">
                        ${post.tags ? post.tags.map(tag => `
                            <span class="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded hover:bg-gray-200 transition-colors cursor-pointer">
                                #${tag}
                            </span>`
                        ).join(''): ''}

                        <!--span class="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded hover:bg-gray-200 transition-colors cursor-pointer">
                            #tags
                        </span-->
                    </div>

                    <div class="pt-4 border-t border-gray-100 flex items-center justify-between text-gray-500 text-sm">
                        <div class="flex items-center gap-1" title="Views">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path></svg>
                            <span>${post.statistic?.views_count || 0}</span>
                        </div>

                        <div class="flex items-center gap-4">
                            <div class="flex items-center gap-1 hover:text-red-500 transition-colors cursor-pointer" title="Likes">
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path></svg>
                                <span>${post.statistic?.likes_count || 0}</span>
                            </div>
                            <div class="flex items-center gap-1 hover:text-teal-600 transition-colors cursor-pointer" title="Comments">
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path></svg>
                                <span>${post.statistic?.comments_count || 0}</span>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            return card;
        }

        loadPublishedPosts();
    </script>
    
</body>
</html>
```


4) Створення макету `./code/templates/post_details.html` для відображення детальної інформації конкретного посту
```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
    
    <!-- ВАЖЛИВО: base href допомагає браузеру правильно шукати файли, коли ми знаходимось у вкладених папках типу /post/something -->
    <base href="/"> 
    <title>Post Details</title>
</head>
<body class="bg-gray-50 text-gray-800">

    <header>
        <nav class="py-6 px-6 flex justify-around items-center border-b border-gray-200">
            <a href="/" class="text-xl font-semibold">MongoDB Blog</a>
            <div class="space-x-6">
                <input class="py-1 px-2 border border-gray-500 rounded w-1/3" type="search" placeholder="Search...">
                <a href="/" class="text-lg font-semibold hover:text-gray-500">Home</a>
                <a href="#" class="text-lg font-semibold hover:text-gray-500">New post</a>
            </div>
        </nav>
    </header>

    <!-- Main Content -->
    <main class="container mx-auto px-6 py-8 max-w-4xl" id="postContainer">
        <!-- Loading State -->
        <div id="loading" class="text-center py-20">
            <div class="inline-block animate-spin rounded-full h-8 w-8 border-4 border-teal-500 border-t-transparent"></div>
            <p class="mt-2 text-gray-500">Loading post...</p>
        </div>

        <!-- Error State -->
        <div id="error" class="hidden bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
            <strong class="font-bold">Error!</strong>
            <span class="block sm:inline" id="errorMessage">Something went wrong.</span>
        </div>

        <!-- Post Content (Hidden by default) -->
        <article id="postContent" class="hidden bg-white rounded-xl shadow-sm overflow-hidden mb-8">
            <div class="h-64 md:h-96 w-full relative">
                <img src="https://dummyimage.com/800x400/f3f4f6/00786F.png&text=Post+Hero+Image" 
                     alt="Post Cover" 
                     class="w-full h-full object-cover">
                <div class="absolute bottom-0 left-0 w-full bg-gradient-to-t from-black/70 to-transparent p-6 md:p-8">
                    <a href="#" id="postCategoryLink" class="inline-block bg-teal-600 text-white text-xs font-bold px-3 py-1 rounded-md mb-3 hover:bg-teal-700 transition">
                        <!-- Category Name -->
                    </a>
                    <h1 id="postTitle" class="text-3xl md:text-4xl font-bold text-white leading-tight">
                        <!-- Post Title -->
                    </h1>
                </div>
            </div>

            <div class="p-6 md:p-8">
                <!-- Meta Info -->
                <div class="flex items-center justify-between text-sm text-gray-500 mb-8 pb-8 border-b border-gray-100">
                    <div class="flex items-center gap-2">
                        <div class="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center font-bold text-gray-500">
                            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
                        </div>
                        <div>
                            <p class="font-medium text-gray-900" id="postAuthor">@Author</p>
                            <time id="postDate">Date</time>
                        </div>
                    </div>
                    
                    <div class="flex gap-4">
                        <div class="flex items-center gap-1" title="Views">
                            <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path></svg>
                            <span id="postViews">0</span>
                        </div>
                        <div class="flex items-center gap-1" title="Likes">
                            <svg class="w-5 h-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path></svg>
                            <span id="postLikes">0</span>
                        </div>
                    </div>
                </div>

                <div id="postBody" class="prose max-w-none text-gray-700 leading-relaxed mb-8"></div>
                <div id="postTags" class="flex flex-wrap gap-2 mb-8"></div>
            </div>
        </article>

        <!-- Comments Section -->
        <section id="commentsSection" class="hidden max-w-3xl mx-auto">
            <h3 class="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                Comments 
                <span id="commentsCount" class="bg-gray-200 text-gray-700 text-sm py-0.5 px-2 rounded-full">0</span>
            </h3>
            <div id="commentsList" class="space-y-4"></div>
        </section>
    </main>

    <script>

        function getSlugFromUrl() {
            const path = window.location.pathname; 
            const parts = path.split('/'); 
            return parts[parts.length - 1]; 
        }

        async function loadPost() {
            const slug = getSlugFromUrl();
            
            if (!slug || slug === 'post') { // Перевірка чи є слаг
                showError("No post slug provided in URL.");
                return;
            }

            try {
                const response = await fetch(`http://localhost:3000/api/posts/${slug}`);
                
                if (!response.ok) {
                    throw new Error(`Server error: ${response.status}`);
                }

                const data = await response.json();
                
                if (!data || !data.post || data.post.length === 0) {
                    throw new Error("Post not found");
                }

                const post = Array.isArray(data.post) ? data.post[0] : data.post;
                const comments = data.comments || [];

                renderPost(post);
                renderComments(comments);

            } catch (error) {
                showError(error.message);
            }
        }

        function renderPost(post) {
            document.getElementById('loading').classList.add('hidden');
            document.getElementById('postContent').classList.remove('hidden');
            document.getElementById('commentsSection').classList.remove('hidden');

            document.title = `${post.title} - MongoDB Blog`;
            document.getElementById('postTitle').textContent = post.title;
            
            const categoryLink = document.getElementById('postCategoryLink');
            categoryLink.textContent = post.category?.category_name || 'Uncategorized';
            const categorySlug = post.category?.slug || '#'; 
            categoryLink.href = `/category/${categorySlug}`;

            document.getElementById('postAuthor').textContent = `@${post.author?.username || 'Unknown'}`;
            const date = new Date(post.published_at || post.created_at).toLocaleDateString('uk-UA', { year: 'numeric', month: 'long', day: 'numeric' });
            document.getElementById('postDate').textContent = date;
            
            document.getElementById('postViews').textContent = post.statistic?.views_count || 0;
            document.getElementById('postLikes').textContent = post.statistic?.likes_count || 0;

            const contentHTML = post.content ? post.content.replace(/\n/g, '<br>') : '';
            document.getElementById('postBody').innerHTML = contentHTML;

            const tagsContainer = document.getElementById('postTags');
            if (post.tags && post.tags.length > 0) {
                post.tags.forEach(tag => {
                    const tagSpan = document.createElement('span');
                    tagSpan.className = 'bg-gray-100 text-gray-600 text-sm px-3 py-1 rounded-full hover:bg-gray-200 transition cursor-pointer';
                    tagSpan.textContent = `#${tag}`;
                    tagsContainer.appendChild(tagSpan);
                });
            }
        }

        function renderComments(comments) {
            const list = document.getElementById('commentsList');
            document.getElementById('commentsCount').textContent = comments.length;
            
            if (comments.length === 0) {
                list.innerHTML = '<p class="text-gray-500 italic">No comments yet. Be the first to share your thoughts!</p>';
                return;
            }

            comments.forEach(comment => {
                const date = new Date(comment.created_at).toLocaleDateString('uk-UA');
                const commentEl = document.createElement('div');
                commentEl.className = 'bg-white p-6 rounded-lg shadow-sm border border-gray-100';
                commentEl.innerHTML = `
                    <div class="flex items-center justify-between mb-3">
                        <div class="flex items-center gap-2">
                            <div class="font-bold text-gray-900">${comment.author?.username || 'Anonymous'}</div>
                            <span class="text-gray-400 text-xs">•</span>
                            <time class="text-sm text-gray-500">${date}</time>
                        </div>
                    </div>
                    <p class="text-gray-700 text-sm leading-relaxed">${comment.content}</p>
                    <div class="mt-3 flex items-center gap-1 text-xs text-gray-400">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path></svg>
                        <span>${comment.statistic?.likes_count || 0}</span>
                    </div>
                `;
                list.appendChild(commentEl);
            });
        }

        function showError(msg) {
            document.getElementById('loading').classList.add('hidden');
            const errorEl = document.getElementById('error');
            errorEl.classList.remove('hidden');
            document.getElementById('errorMessage').textContent = msg;
        }

        loadPost();
    </script>
</body>
</html>
```

Файл для відображення всіх постів конкретної категорії 
5) Створення макету `./code/templates/category_posts.html` для відображення всіх постів конкретної категорії
```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
    <base href="/">
    <title>Blog</title>
</head>
<body class="bg-gray-50 text-gray-800">
    <header>
        <nav class="py-6 px-6 flex justify-around items-center border-b border-gray-200">
            <a href="/" class="text-xl font-semibold">MongoDB Blog</a>
            <div class="space-x-6">
                <input class="py-1 px-2 border border-gray-500 rounded w-1/3" type="search" placeholder="Search...">
                <a href="/" class="text-lg font-semibold hover:text-gray-500">Home</a>
                <a href="#" class="text-lg font-semibold hover:text-gray-500">New post</a>
            </div>
        </nav>
    </header>

    <div class="px-6 py-6">
        <div class="m-6 px-6 py-12 bg-gray-100 rounded-xl">
            <h2 class="mb-12 text-2xl text-center" id="category-header">
                Latest posts
            </h2>
            <div class="grid grid-cols-4 gap-3" id="postsGrid">
                <!-- Місце де генеруються записи блоку-->
            </div>
        </div>
    </div>

    <script>

        function getSlugFromUrl() {
            const path = window.location.pathname; 
            const parts = path.split('/'); 
            return parts[parts.length - 1]; 
        }

        let allPosts = [];
        const slug = getSlugFromUrl();
        
        async function loadPublishedPosts() {

            if (!slug || slug === 'post') { // Перевірка чи є слаг
                showError("No post slug provided in URL.");
                return;
            }

            try {
                const response = await fetch(`http://localhost:3000/api/category/${slug}`);
                if (!response.ok) throw new Error('Network error');
                
                allPosts = await response.json();
                renderAllPosts(allPosts);
            } catch (error) {
                alert(`Error: ${error.message}. \n\nCheck if server still running`);
            }
        }

        async function renderAllPosts(posts) {
            const grid = document.getElementById('postsGrid');
            grid.innerHTML = '';

            if (posts.length == 0){
                grid.innerHTML = '<div class="mt-12 col-span-4"><h3 class="mb-12 text-xl text-center"> No posts available...</h2></div>';
                return;
            }

            document.getElementById('category-header').innerHTML = `${posts[0].category.category_name} Category`;

            posts.forEach((post) => { // можливо потрібно індекс
                const card = createPostCard(post);
                grid.appendChild(card);
            });
        }

        function createPostCard(post) {
            const card = document.createElement('article');
            card.className = 'max-w-sm bg-white rounded-xl shadow-md overflow-hidden border border-gray-100 flex flex-col h-full';

            const imageUrl = 'https://dummyimage.com/400x300/f3fff6/00786F.png&text=Post+Image';

            const shortContent = post.content ? post.content.substring(0, 100) + '...' : 'No description';
            const date = new Date(post.published_at).toLocaleDateString('uk-UA');

            card.innerHTML = `
                <div class="group block relative">
                    <a href="/post/${post.slug}" class=" h-48 overflow-hidden">
                        <img 
                        src="${imageUrl}" 
                        alt="${post.slug}" 
                                class="w-full h-full object-cover"
                        />   
                    </a>
                    <a href="/category/${slug}">
                        <span class="absolute top-4 left-4 bg-teal-600/90 text-white text-xs font-bold px-2.5 py-1 rounded-md">
                            ${post.category.category_name}</a>
                        </span>
                    </a>
                </div>

                <div class="p-5 flex flex-col flex-grow">
                    <div class="flex items-center justify-between text-xs text-gray-500 mb-3">
                        <div class="flex items-center gap-1">
                            <span class="font-medium text-gray-900">@${post.author.username}</span>
                        </div>
                        <time datetime="${date}">
                            ${date}
                        </time>
                    </div>

                    <a href="/post/${post.slug}">
                        <h2 class="text-xl font-bold text-gray-900 mb-2 line-clamp-2">
                            ${post.title}
                        </h2>
                    </a>

                    <p class="text-gray-600 text-sm mb-4 line-clamp-3 flex-grow">
                        ${shortContent} 
                    </p>

                    <div class="flex flex-wrap gap-2 mb-4">
                        ${post.tags ? post.tags.map(tag => `
                            <span class="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded hover:bg-gray-200 transition-colors cursor-pointer">
                                #${tag}
                            </span>`
                        ).join(''): ''}

                        <!--span class="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded hover:bg-gray-200 transition-colors cursor-pointer">
                            #tags
                        </span-->
                    </div>

                    <div class="pt-4 border-t border-gray-100 flex items-center justify-between text-gray-500 text-sm">
                        <div class="flex items-center gap-1" title="Views">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path></svg>
                            <span>${post.statistic?.views_count || 0}</span>
                        </div>

                        <div class="flex items-center gap-4">
                            <div class="flex items-center gap-1 hover:text-red-500 transition-colors cursor-pointer" title="Likes">
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path></svg>
                                <span>${post.statistic?.likes_count || 0}</span>
                            </div>
                            <div class="flex items-center gap-1 hover:text-teal-600 transition-colors cursor-pointer" title="Comments">
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path></svg>
                                <span>${post.statistic?.comments_count || 0}</span>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            return card;
        }

        loadPublishedPosts();
    </script>
    
</body>
</html>
```

6) Запуск сервера
```bash
node server.js
```


## Висновки
Під час виконання лабораторної роботи було практично освоєно принципи роботи з документо-орієнтованою СУБД MongoDB на прикладі створення системи керування блогом. Я навчився проектувати схеми даних із JSON-валідацією, виконувати базові операції CRUD та реалізовувати складні вибірки з використанням логічних операторів і регулярних виразів. Крім того, було опановано інструменти оптимізації продуктивності через створення різних типів індексів (простих, складених) та використання Aggregation Framework для аналізу даних, об’єднання колекцій через $lookup і створення представлень, що дозволило оцінити переваги гнучкості NoSQL порівняно з реляційними базами даних. Для закріплення знань, було реалізовано простий додаток із можливістю перегляду постів.

## Додаток А. Повний код 
Всі файли з кодом збережено в директорії `code/` з відповідними номерами та описовими назвами.