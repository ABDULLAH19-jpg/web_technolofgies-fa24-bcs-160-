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
            min: [0, "Price cannot be negative."]
        },
        category: {
            type: String,
            required: [true, "Product category is required."],
            enum: ["unstitched", "ready", "accessories"],
            lowercase: true,
            trim: true
        },
        categoryLabel: {
            type: String,
            required: [true, "Category label is required."],
            trim: true
        },
        image: {
            type: String,
            default: "/images/product1.jpg",
            trim: true
        },
        description: {
            type: String,
            required: [true, "Product description is required."],
            trim: true
        },
        sizes: {
            type: [String],
            default: ["Small (S)", "Medium (M)", "Large (L)"]
        }
    },
    { timestamps: true }
);

// Indexes for faster category filtering and price sorting
productSchema.index({ category: 1 });
productSchema.index({ price: 1 });

module.exports = mongoose.model("Product", productSchema);
