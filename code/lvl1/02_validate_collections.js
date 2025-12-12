// use blog;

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
