// Топ 10 авторів за кількістю постів
// створюємо агрегацію у реальному часі, ігноруючи поле statistic.posts_count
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


// Популярні категорії за кількістю постів (топ 5)
// створюємо агрегацію у реальному часі, ігноруючи поле statistic.posts_count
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

// Статистика коментарів (загальна, середня на пост)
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