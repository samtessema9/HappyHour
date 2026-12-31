// Usage: npm run make-admin -- <username>
const mongoose = require('mongoose');
const connectToDB = require('../config/db');
const Users = require('../models/Users');

const run = async () => {
    const userName = process.argv[2];
    if (!userName) throw new Error('Usage: npm run make-admin -- <username>');

    await connectToDB();
    const user = await Users.findOneAndUpdate({ userName }, { isAdmin: true });
    if (!user) throw new Error(`No user named "${userName}"`);
    console.log(`${userName} is now an admin`);
};

run()
    .catch((err) => {
        console.error(err.message);
        process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());
