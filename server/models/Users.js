const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        userName: { type: String, required: true, trim: true, unique: true },
        password: { type: String, required: true },
        // Only ever set by scripts/makeAdmin.js
        isAdmin: { type: Boolean, default: false },
        favoriteVenues: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Venue' }],
    },
    {
        timestamps: true,
        toJSON: {
            transform: (doc, ret) => {
                delete ret.password;
            },
        },
    }
);

module.exports = mongoose.model('User', userSchema);
