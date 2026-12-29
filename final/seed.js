const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const mongoose = require("mongoose");
const Product = require("./models/Product");

// Roll No. FA24-BCS-160 -> N = 60 -> P = (60 % 5) + 8 = 8 products
const products = [
    {
        name: "Floral Printed Suit",
        price: 8990,
        category: "unstitched",
        image: "/images/product1.jpg",
        description:
            "Embrace classic elegance with our signature floral printed suit from the Floral Muse collection. Crafted from breathable fabric, ideal for casual and festive daytime wear.",
        stock: 10
    },
    {
        name: "Elegant Formal Wear",
        price: 12500,
        category: "ready",
        image: "/images/product2.jpeg",
        description:
            "Refined ready-to-wear ensemble designed for formal evenings and special occasions, offering a structured silhouette and comfortable drape.",
        stock: 6
    },
    {
        name: "Embroidered Collection",
        price: 10990,
        category: "unstitched",
        image: "/images/product3.jpeg",
        description:
            "Unstitched embroidered suit featuring detailed threadwork and versatile fabric cuts so you can tailor the fit to your personal style.",
        stock: 8
    },
    {
        name: "Summer Lawn Suit",
        price: 2500,
        category: "unstitched",
        image: "/images/product4.jpeg",
        description:
            "Lightweight breathable lawn suit made for warm weather, blending soft textures with clean everyday prints.",
        stock: 12
    },
    {
        name: "Luxury Pret",
        price: 14990,
        category: "ready",
        image: "/images/product5.jpeg",
        description:
            "Statement ready-to-wear outfit crafted with elevated finishing touches for festive dinners and celebratory events.",
        stock: 2
    },
    {
        name: "Printed Two Piece",
        price: 3200,
        category: "unstitched",
        image: "/images/product6.jpeg",
        description:
            "Easy-to-style printed two-piece set designed for everyday comfort with crisp seasonal patterns.",
        stock: 10
    },
    {
        name: "Festive Edition",
        price: 16500,
        category: "ready",
        image: "/images/product7.jpeg",
        description:
            "Occasion-ready festive edit piece combining rich detailing with balanced tailoring for memorable gatherings.",
        stock: 0
    },
    {
        name: "Classic Collection",
        price: 1990,
        category: "accessories",
        image: "/images/product9.jpg",
        description:
            "Timeless accent piece from the Classic Collection, crafted to complement both casual and formal outfits.",
        stock: 15
    }
];

async function seed() {
    const mongoUri = process.env.MONGO_URI;
    if (!mongoUri) {
        console.error("MONGO_URI is missing in .env");
        process.exit(1);
    }

    try {
        await mongoose.connect(mongoUri);
        console.log("Connected to MongoDB");

        await Product.deleteMany({});
        const inserted = await Product.insertMany(products);
        console.log(`Seeded ${inserted.length} products.`);

        await mongoose.disconnect();
        process.exit(0);
    } catch (err) {
        console.error("Seeding failed:", err.message);
        await mongoose.disconnect();
        process.exit(1);
    }
}

seed();
