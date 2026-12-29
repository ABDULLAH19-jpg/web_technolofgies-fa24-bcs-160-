const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Product name is required."],
            trim: true
        },
        price: {
            type: Number,
            required: [true, "Product price is required."],
            min: [0, "Price must be 0 or greater."]
        },
        category: {
            type: String,
            required: [true, "Product category is required."],
            enum: {
                values: ["unstitched", "ready", "accessories"],
                message: "Category must be unstitched, ready, or accessories."
            },
            lowercase: true,
            trim: true
        },
        image: {
            type: String,
            default: "/images/product1.jpg",
            trim: true
        },
        description: {
            type: String,
            default: "",
            trim: true
        },
        stock: {
            type: Number,
            default: 10,
            min: [0, "Stock cannot be negative."]
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Product", productSchema);
