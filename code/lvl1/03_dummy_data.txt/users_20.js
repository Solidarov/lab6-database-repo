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

  // --- AUTHORS (5) ---
  {
    username: "code_ninja",
    email: "ninja@dev.io",
    password_hash: dummyHash,
    role: "author",
    profile: { full_name: "Ivan Coder", bio: "JS Enthusiast", avatar_url: "/avatars/ivan.png" },
    statistic: { posts_count: 0, comments_count: 0 },
    status: "active",
    created_at: new Date("2023-02-01T09:30:00Z")
  },
  {
    username: "data_wizard",
    email: "anna.data@py.org",
    password_hash: dummyHash,
    role: "author",
    profile: { full_name: "Anna Py", bio: "Data Scientist & AI lover", avatar_url: "/avatars/anna.png" },
    statistic: { posts_count: 0, comments_count: 0 },
    status: "active",
    created_at: new Date("2023-02-05T14:15:00Z")
  },
  {
    username: "travel_guru",
    email: "mark.trip@world.com",
    password_hash: dummyHash,
    role: "author",
    profile: { full_name: "Mark Polo", bio: "Digital Nomad", avatar_url: "/avatars/mark.png" },
    statistic: { posts_count: 0, comments_count: 0 },
    status: "active",
    created_at: new Date("2023-02-10T11:00:00Z")
  },
  {
    username: "chef_mario",
    email: "mario@kitchen.it",
    password_hash: dummyHash,
    role: "author",
    profile: { full_name: "Mario Rossi", bio: "Food blogger", avatar_url: "/avatars/mario.png" },
    statistic: { posts_count: 0, comments_count: 0 },
    status: "inactive", // Author took a break
    created_at: new Date("2023-03-01T08:00:00Z")
  },
  {
    username: "tech_reviewer",
    email: "gadget@review.net",
    password_hash: dummyHash,
    role: "author",
    profile: { full_name: "Gary Gadget", bio: "Honest reviews", avatar_url: "/avatars/gary.png" },
    statistic: { posts_count: 0, comments_count: 0 },
    status: "blocked", // Blocked for spam
    created_at: new Date("2023-03-10T16:20:00Z")
  },

  // --- READERS (13) ---
  {
    username: "reader_one",
    email: "r1@test.com",
    password_hash: dummyHash,
    role: "reader",
    profile: { full_name: "Reader One", bio: "Just reading", avatar_url: "" },
    statistic: { posts_count: 0, comments_count: 0 },
    status: "active",
    created_at: new Date()
  },
  {
    username: "fast_reader",
    email: "fast@test.com",
    password_hash: dummyHash,
    role: "reader",
    profile: { full_name: "Sonic", bio: "Speed reader", avatar_url: "" },
    statistic: { posts_count: 0, comments_count: 0 },
    status: "active",
    created_at: new Date()
  },
  {
    username: "slow_reader",
    email: "slow@test.com",
    password_hash: dummyHash,
    role: "reader",
    profile: { full_name: "Turtle", bio: "Deep thinker", avatar_url: "" },
    statistic: { posts_count: 0, comments_count: 0 },
    status: "active",
    created_at: new Date()
  },
  {
    username: "comment_troll",
    email: "troll@cave.net",
    password_hash: dummyHash,
    role: "reader",
    profile: { full_name: "Troll Face", bio: "Problem maker", avatar_url: "" },
    statistic: { posts_count: 0, comments_count: 0 },
    status: "blocked",
    created_at: new Date()
  },
  {
    username: "guest_user_1",
    email: "guest1@temp.com",
    password_hash: dummyHash,
    role: "reader",
    profile: { full_name: "Guest 1", bio: "", avatar_url: "" },
    statistic: { posts_count: 0, comments_count: 0 },
    status: "inactive",
    created_at: new Date()
  },
  {
    username: "guest_user_2",
    email: "guest2@temp.com",
    password_hash: dummyHash,
    role: "reader",
    profile: { full_name: "Guest 2", bio: "", avatar_url: "" },
    statistic: { posts_count: 0, comments_count: 0 },
    status: "active",
    created_at: new Date()
  },
  {
    username: "j_doe",
    email: "john.doe@email.com",
    password_hash: dummyHash,
    role: "reader",
    profile: { full_name: "John Doe", bio: "Generic user", avatar_url: "" },
    statistic: { posts_count: 0, comments_count: 0 },
    status: "active",
    created_at: new Date()
  },
  {
    username: "jane_doe",
    email: "jane.doe@email.com",
    password_hash: dummyHash,
    role: "reader",
    profile: { full_name: "Jane Doe", bio: "Generic user 2", avatar_url: "" },
    statistic: { posts_count: 0, comments_count: 0 },
    status: "active",
    created_at: new Date()
  },
  {
    username: "mongo_fan",
    email: "fan@mongo.db",
    password_hash: dummyHash,
    role: "reader",
    profile: { full_name: "M. DB", bio: "Learning NoSQL", avatar_url: "" },
    statistic: { posts_count: 0, comments_count: 0 },
    status: "active",
    created_at: new Date()
  },
  {
    username: "sql_lover",
    email: "sql@legacy.db",
    password_hash: dummyHash,
    role: "reader",
    profile: { full_name: "S. QL", bio: "Hates JSON", avatar_url: "" },
    statistic: { posts_count: 0, comments_count: 0 },
    status: "active",
    created_at: new Date()
  },
  {
    username: "lurker_99",
    email: "lurk@shadows.com",
    password_hash: dummyHash,
    role: "reader",
    profile: { full_name: "Lurker", bio: "", avatar_url: "" },
    statistic: { posts_count: 0, comments_count: 0 },
    status: "active",
    created_at: new Date()
  },
  {
    username: "spammer_bot",
    email: "bot@spam.xyz",
    password_hash: dummyHash,
    role: "reader",
    profile: { full_name: "Viagra Seller", bio: "Buy now", avatar_url: "" },
    statistic: { posts_count: 0, comments_count: 0 },
    status: "blocked",
    created_at: new Date()
  },
  {
    username: "newbie_dev",
    email: "jun@dev.com",
    password_hash: dummyHash,
    role: "reader",
    profile: { full_name: "Junior", bio: "Studying", avatar_url: "" },
    statistic: { posts_count: 0, comments_count: 0 },
    status: "active",
    created_at: new Date()
  }
];

db.users.insertMany(usersData);