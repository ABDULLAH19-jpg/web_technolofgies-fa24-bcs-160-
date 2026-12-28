const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Full name is required."],
            trim: true
        },
        email: {
            type: String,
            required: [true, "Email address is required."],
            unique: true,
            lowercase: true,
            trim: true
        },
        password: {
            type: String,
            required: [true, "Password is required."],
            // Excluded from queries by default so password hashes never leak accidentally
            select: false
        },
        role: {
            type: String,
            enum: ["user", "admin"],
            default: "user"
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
