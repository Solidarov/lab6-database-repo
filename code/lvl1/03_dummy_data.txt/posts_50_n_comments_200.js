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