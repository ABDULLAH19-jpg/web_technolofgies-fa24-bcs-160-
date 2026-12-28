const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Product = require("./models/Product");

const sampleProducts = [
    {
        name: "Floral Printed Suit",
        price: 8990,
        category: "unstitched",
        categoryLabel: "UNSTITCHED / FLORAL MUSE",
        image: "/images/product1.jpg",
        description:
            "Embrace classic elegance with our signature Floral Printed Suit from the Floral Muse collection. Crafted from breathable fabric with intricate floral print details, ideal for casual gatherings and festive daytime wear.",
        sizes: ["Small (S)", "Medium (M)", "Large (L)"]
    },
    {
        name: "Elegant Formal Wear",
        price: 12500,
        category: "ready",
        categoryLabel: "READY TO WEAR",
        image: "/images/product2.jpeg",
        description:
            "Refined ready-to-wear ensemble designed for formal evenings and special occasions, offering a structured silhouette and comfortable drape.",
        sizes: ["Small (S)", "Medium (M)", "Large (L)"]
    },
    {
        name: "Embroidered Collection",
        price: 10990,
        category: "unstitched",
        categoryLabel: "UNSTITCHED / EMBROIDERED",
        image: "/images/product3.jpeg",
        description:
            "Unstitched embroidered suit featuring detailed threadwork and versatile fabric cuts so you can tailor the fit to your personal style.",
        sizes: ["Small (S)", "Medium (M)", "Large (L)"]
    },
    {
        name: "Summer Lawn Suit",
        price: 7500,
        category: "unstitched",
        categoryLabel: "UNSTITCHED / SUMMER LAWN",
        image: "/images/product4.jpeg",
        description:
            "Lightweight breathable lawn suit made for warm weather, blending soft textures with clean everyday prints.",
        sizes: ["Small (S)", "Medium (M)", "Large (L)"]
    },
    {
        name: "Luxury Pret",
        price: 14990,
        category: "ready",
        categoryLabel: "READY TO WEAR / LUXURY PRET",
        image: "/images/product5.jpeg",
        description:
            "Statement ready-to-wear outfit crafted with elevated finishing touches for festive dinners and celebratory events.",
        sizes: ["Small (S)", "Medium (M)", "Large (L)"]
    },
    {
        name: "Printed Two Piece",
        price: 6990,
        category: "unstitched",
        categoryLabel: "UNSTITCHED / DAILY WEAR",
        image: "/images/product6.jpeg",
        description:
            "Easy-to-style printed two-piece set designed for everyday comfort with crisp seasonal patterns.",
        sizes: ["Small (S)", "Medium (M)", "Large (L)"]
    },
    {
        name: "Festive Edition",
        price: 16500,
        category: "ready",
        categoryLabel: "READY TO WEAR / FESTIVE EDIT",
        image: "/images/product7.jpeg",
        description:
            "Occasion-ready festive edit piece combining rich detailing with balanced tailoring for memorable gatherings.",
        sizes: ["Small (S)", "Medium (M)", "Large (L)"]
    },
    {
        name: "Classic Collection",
        price: 9500,
        category: "accessories",
        categoryLabel: "ACCESSORIES / CLASSIC",
        image: "/images/product9.jpg",
        description:
            "Timeless accent piece from the Classic Collection, crafted to complement both casual and formal outfits.",
        sizes: ["Standard"]
    }
];

async function seed() {
    const uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/fashion-store-a4";
    const isLocal = /^mongodb:\/\/(?:[^@/]*@)?(localhost|127\.0\.0\.1)(:\d+)?\//.test(uri);

    if (!isLocal && process.env.SEED_FORCE !== "yes") {
        console.error("Refusing to seed a non-local database. Set SEED_FORCE=yes to override.");
        process.exit(1);
    }

    try {
        await connectDB();
        await Product.deleteMany({});
        const inserted = await Product.insertMany(sampleProducts);
        console.log(`Seeded ${inserted.length} products into MongoDB.`);
        await mongoose.disconnect();
        process.exit(0);
    } catch (err) {
        console.error("Seed failed:", err);
        await mongoose.disconnect();
        process.exit(1);
    }
}

seed();
