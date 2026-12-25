const { test, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');

process.env.JWT_SECRET = 'only-used-in-tests';
process.env.RATE_LIMIT_MAX = '10000';

const app = require('../app');
const User = require('../models/User');
const Booking = require('../models/Booking');
const Carprovider = require('../models/Carprovider');

const API = '/api/v1';
const dates = { date: '2027-06-01', returnDate: '2027-06-03' };
let mongo;
let counter = 0;

before(async () => {
    mongo = await MongoMemoryServer.create();
    mongoose.set('strictQuery', true);
    await mongoose.connect(mongo.getUri());
    await User.init();
});

after(async () => {
    await mongoose.disconnect();
    await mongo.stop();
});

beforeEach(async () => {
    await Promise.all([User.deleteMany({}), Booking.deleteMany({}), Carprovider.deleteMany({})]);
});

const register = async (extra = {}) => {
    counter += 1;
    const res = await request(app).post(`${API}/auth/register`).send({
        name: `User ${counter}`,
        phonenum: `08${counter}`,
        email: `user${counter}@example.com`,
        password: 'secret123',
        ...extra
    });
    return res.body;
};

const makeAdmin = async () => {
    const user = await register();
    await User.updateOne({ _id: user._id }, { role: 'admin' });
    return user;
};

const makeProvider = () => {
    counter += 1;
    return Carprovider.create({
        name: `Provider ${counter}`, description: 'd', address: 'a', district: 'd', province: 'p', tel: '1'
    });
};

const as = (user, method, path) =>
    request(app)[method](`${API}${path}`).set('Authorization', `Bearer ${user.token}`);

const book = (user, provider, body = dates) =>
    as(user, 'post', `/carproviders/${provider.id}/bookings`).send(body);

test('nobody can register as an admin', async () => {
    const user = await register({ role: 'admin' });
    assert.equal(user.role, 'user');
    assert.equal((await User.findById(user._id)).role, 'user');
});

test('login works, and still works after the account earns points', async () => {
    const user = await register();
    const provider = await makeProvider();
    assert.equal((await book(user, provider)).status, 201);

    const ok = await request(app).post(`${API}/auth/login`).send({ email: user.email, password: 'secret123' });
    assert.equal(ok.status, 200);
    assert.equal(ok.body.password, undefined);

    const wrong = await request(app).post(`${API}/auth/login`).send({ email: user.email, password: 'nope' });
    assert.equal(wrong.status, 401);
});

test('saving a user without changing the password keeps the same hash', async () => {
    const { _id } = await register();
    const user = await User.findById(_id).select('+password');
    const hash = user.password;
    user.name = 'New name';
    await user.save();
    assert.equal((await User.findById(_id).select('+password')).password, hash);
});

test('login rejects query objects instead of strings', async () => {
    const res = await request(app).post(`${API}/auth/login`).send({ email: { $gt: '' }, password: { $gt: '' } });
    assert.equal(res.status, 400);
});

test('bookings need a login', async () => {
    assert.equal((await request(app).get(`${API}/bookings`)).status, 401);
    assert.equal((await as({ token: 'fake' }, 'get', '/bookings')).status, 401);
});

test('a booking belongs to the logged-in user, whatever the body says', async () => {
    const [user, other] = [await register(), await register()];
    const res = await book(user, await makeProvider(), { ...dates, user: other._id });
    assert.equal(res.status, 201);
    assert.equal(res.body.data.user, user._id);
});

test('the return date cannot be before the pick-up date', async () => {
    const user = await register();
    const provider = await makeProvider();
    const bad = await book(user, provider, { date: '2027-06-03', returnDate: '2027-06-01' });
    assert.equal(bad.status, 400);

    const { body } = await book(user, provider);
    const moved = await as(user, 'put', `/bookings/${body.data._id}`).send({ date: '2027-06-30' });
    assert.equal(moved.status, 400);
});

test('a user can have at most 3 bookings', async () => {
    const user = await register();
    const provider = await makeProvider();
    for (let i = 0; i < 3; i += 1) assert.equal((await book(user, provider)).status, 201);
    assert.equal((await book(user, provider)).status, 400);
});

test("users cannot see, edit or delete each other's bookings, but an admin can", async () => {
    const [owner, stranger, admin] = [await register(), await register(), await makeAdmin()];
    const { body } = await book(owner, await makeProvider());
    const path = `/bookings/${body.data._id}`;

    assert.equal((await as(stranger, 'get', path)).status, 404);
    assert.equal((await as(stranger, 'put', path).send(dates)).status, 404);
    assert.equal((await as(stranger, 'delete', path)).status, 404);
    assert.equal((await as(stranger, 'get', '/bookings')).body.count, 0);

    assert.equal((await as(admin, 'get', path)).status, 200);
    assert.equal((await as(admin, 'get', '/bookings')).body.count, 1);
    assert.equal((await as(owner, 'delete', path)).status, 200);
});

test('updating a booking cannot change its owner', async () => {
    const [owner, other] = [await register(), await register()];
    const { body } = await book(owner, await makeProvider());
    const res = await as(owner, 'put', `/bookings/${body.data._id}`).send({ returnDate: '2027-06-05', user: other._id });
    assert.equal(res.status, 200);
    assert.equal(res.body.data.user, owner._id);
    assert.match(res.body.data.returnDate, /^2027-06-05/);
});

test('2 points buy one free rental', async () => {
    const user = await register();
    const provider = await makeProvider();
    const free = () => as(user, 'post', `/carproviders/${provider.id}/bookings/free-rental`).send(dates);

    assert.equal((await free()).status, 400);
    await book(user, provider);
    assert.equal((await book(user, provider)).body.freeRentalAvailable, true);

    const results = await Promise.all([free(), free()]);
    assert.deepEqual(results.map((r) => r.status).sort(), [201, 400]);
    assert.equal((await User.findById(user._id)).points, 0);
});

test('only an admin can manage car providers', async () => {
    const provider = { name: 'New', description: 'd', address: 'a', district: 'd', province: 'p', tel: '1' };
    assert.equal((await as(await register(), 'post', '/carproviders').send(provider)).status, 403);
    assert.equal((await as(await makeAdmin(), 'post', '/carproviders').send(provider)).status, 201);
});

test("deleting a provider removes only that provider's bookings", async () => {
    const [user, admin] = [await register(), await makeAdmin()];
    const [first, second] = [await makeProvider(), await makeProvider()];
    await book(user, first);
    await book(user, second);

    assert.equal((await as(admin, 'delete', `/carproviders/${first.id}`)).status, 200);
    const left = await Booking.find();
    assert.equal(left.length, 1);
    assert.equal(left[0].carprovider.toString(), second.id);
});

test('the public provider list supports filters and pages, and shows no bookings', async () => {
    const provider = await makeProvider();
    await makeProvider();
    await book(await register(), provider);

    const page = await request(app).get(`${API}/carproviders?limit=1&sort=name`);
    assert.equal(page.body.count, 1);
    assert.equal(page.body.total, 2);
    assert.equal(page.body.pagination.next.page, 2);
    assert.equal(page.body.data[0].bookings, undefined);
    assert.ok(page.body.data[0].id);

    const filtered = await request(app).get(`${API}/carproviders`).query({ name: provider.name });
    assert.equal(filtered.body.count, 1);
});

test('a warranty can only be requested for your own booking', async () => {
    const [owner, stranger] = [await register(), await register()];
    const { body } = await book(owner, await makeProvider());
    const claim = { bookingId: body.data._id, type: 'Car Accident', description: 'Scratch' };
    assert.equal((await as(stranger, 'post', '/warranties').send(claim)).status, 404);
    assert.equal((await as(owner, 'post', '/warranties').send(claim)).status, 201);
});

test('a malformed id is a 400, not a crash', async () => {
    assert.equal((await request(app).get(`${API}/carproviders/not-an-id`)).status, 400);
});
