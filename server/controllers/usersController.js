const bcrypt = require('bcrypt');
const asyncHandler = require('express-async-handler');
const Users = require('../models/Users');
const { createToken } = require('../middleware/auth');

const MIN_PASSWORD_LENGTH = 6;

const isText = (value) => typeof value === 'string' && value.trim() !== '';

const getCurrentUser = (req, res) => res.json(req.user);

const addUser = asyncHandler(async (req, res) => {
    const { name, userName, password } = req.body;

    if (!isText(name) || !isText(userName)) {
        return res.status(400).json({ error: 'Name and username are required' });
    }
    if (typeof password !== 'string' || password.length < MIN_PASSWORD_LENGTH) {
        return res.status(400).json({ error: `Password must be at least ${MIN_PASSWORD_LENGTH} characters` });
    }
    if (await Users.exists({ userName: userName.trim() })) {
        return res.status(409).json({ error: 'That username is taken' });
    }

    const user = await Users.create({ name, userName, password: await bcrypt.hash(password, 10) });
    res.status(201).json({ user });
});

const loginUser = asyncHandler(async (req, res) => {
    const { userName, password } = req.body;

    // Requiring plain text also stops query objects from reaching the database.
    const user = isText(userName) && isText(password) && (await Users.findOne({ userName: userName.trim() }));
    if (!user || !(await bcrypt.compare(password, user.password))) {
        return res.status(401).json({ error: 'Incorrect username or password' });
    }

    res.json({ user, token: createToken(user) });
});

const editUser = asyncHandler(async (req, res) => {
    const { name, userName, favoriteVenues } = req.body;

    if (typeof userName === 'string' && userName.trim() !== req.user.userName) {
        if (await Users.exists({ userName: userName.trim() })) {
            return res.status(409).json({ error: 'That username is taken' });
        }
    }

    if (name !== undefined) req.user.name = name;
    if (userName !== undefined) req.user.userName = userName;
    if (favoriteVenues !== undefined) req.user.favoriteVenues = favoriteVenues;
    res.json(await req.user.save());
});

const deleteUser = asyncHandler(async (req, res) => {
    await req.user.deleteOne();
    res.status(204).end();
});

module.exports = { getCurrentUser, addUser, loginUser, editUser, deleteUser };
