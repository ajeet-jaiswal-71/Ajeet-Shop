require("dotenv").config();
process.env.TZ = process.env.TZ || "Asia/Kolkata";

const cloudinaryConfigured = Boolean(
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET,
);

const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  isProd: process.env.NODE_ENV === "production",
  isTest: process.env.NODE_ENV === "test",
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGO_URI,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  bcryptRounds: Number(process.env.BCRYPT_ROUNDS) || 12,
  clientUrls: (process.env.CLIENT_URL || "http://localhost:5173")
    .split(",")
    .map((s) => s.trim()),
  storageProvider:
    process.env.STORAGE_PROVIDER ||
    (cloudinaryConfigured ? "cloudinary" : "local"),
  maxFileSizeMb: Number(process.env.MAX_FILE_SIZE_MB) || 10,
  maxFiles: Number(process.env.MAX_FILES_PER_REQUEST) || 5,
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    apiSecret: process.env.CLOUDINARY_API_SECRET,
  },
  email: {
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT) || 587,
    user: process.env.EMAIL_USER,
    password: process.env.EMAIL_PASSWORD,
    from: process.env.EMAIL_FROM || process.env.SHOP_EMAIL,
  },
  // Every admin notification (new customer, new request) and overdue alert goes to ALL of these.
  notifyEmails: (
    process.env.NOTIFY_EMAILS ||
    "ajeetjayswal71@gmail.com,ajaditya1908@gmail.com"
  )
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean),
  alerts: {
    overdueEveryHours: Number(process.env.OVERDUE_ALERT_EVERY_HOURS) || 6,
  },
  resetTokenMinutes: Number(process.env.RESET_TOKEN_MINUTES) || 30,
  business: {
    name: "Ajeet Digital Services",
    cateringName: "Ajeet Catering Services",
    owner: "Ajeet Kumar Jaiswal",
    address: [
      "Front of Tons Food Park",
      "Nanda Ki Chowki",
      "Sudhowala",
      "Dehradun",
      "Uttarakhand - 248007",
    ],
    whatsapp: process.env.SHOP_WHATSAPP_NUMBER || "7456067529",
    phones: [process.env.SHOP_PHONE_1 || "9458344385", process.env.SHOP_PHONE_2]
      .filter(Boolean),
    email: process.env.SHOP_EMAIL || "ajeetjayswal71@gmail.com",
    mapsUrl: process.env.MAPS_URL || "",
  },
};

env.alerts.adminEmail = env.notifyEmails.join(", "); // kept for the admin panel display

module.exports = env;
