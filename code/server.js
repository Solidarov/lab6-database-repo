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

