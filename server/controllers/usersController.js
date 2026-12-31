const bcrypt = require('bcryptjs');
const Users = require('../models/Users');
const Venues = require('../models/Venues');
const { createToken } = require('../middleware/auth');
const { withStatus } = require('../utils/happyHours');
const { PUBLIC } = require('./venuesController');

const MIN_PASSWORD_LENGTH = 6;

const isText = (value) => typeof value === 'string' && value.trim() !== '';

const signedIn = (user) => ({ user, token: createToken(user) });

const getCurrentUser = (req, res) => res.json(req.user);

const addUser = async (req, res) => {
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
    res.status(201).json(signedIn(user));
};

const loginUser = async (req, res) => {
    const { userName, password } = req.body;

    // Requiring plain text also stops query objects from reaching the database.
    const user = isText(userName) && isText(password) && (await Users.findOne({ userName: userName.trim() }));
    if (!user || !(await bcrypt.compare(password, user.password))) {
        return res.status(401).json({ error: 'Incorrect username or password' });
    }

    res.json(signedIn(user));
};

const editUser = async (req, res) => {
    const { name, userName } = req.body;

    if (!isText(name) || !isText(userName)) {
        return res.status(400).json({ error: 'Name and username are required' });
    }
    if (await Users.exists({ userName: userName.trim(), _id: { $ne: req.user._id } })) {
        return res.status(409).json({ error: 'That username is taken' });
    }

    req.user.set({ name, userName });
    res.json(await req.user.save());
};

const deleteUser = async (req, res) => {
    await req.user.deleteOne();
    res.status(204).end();
};

const getFavorites = async (req, res) => {
    const venues = await Venues.find({ ...PUBLIC, _id: { $in: req.user.favoriteVenues } }).sort('name').lean();
    res.json(venues.map((venue) => withStatus(venue)));
};

const updateFavorites = (operator) => async (req, res) => {
    const update = { [operator]: { favoriteVenues: req.params.venueId } };
    res.json(await Users.findByIdAndUpdate(req.user._id, update, { returnDocument: 'after' }));
};

module.exports = {
    getCurrentUser,
    addUser,
    loginUser,
    editUser,
    deleteUser,
    getFavorites,
    addFavorite: updateFavorites('$addToSet'),
    removeFavorite: updateFavorites('$pull'),
};
