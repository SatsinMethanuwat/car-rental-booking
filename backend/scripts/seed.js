// Creates the first admin account and a few sample car providers.
// Safe to run more than once: existing records are left as they are.
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', 'config', 'config.env') });

const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Carprovider = require('../models/Carprovider');

const sampleProviders = [
    { name: 'Riverside Car Rental', description: 'Compact cars for trips around the city.', address: '1 Example Road', district: 'Bang Rak', province: 'Bangkok', tel: '000-000-0001' },
    { name: 'Northern Hills Rental', description: 'SUVs and pickups for mountain roads.', address: '2 Example Road', district: 'Mueang', province: 'Chiang Mai', tel: '000-000-0002' },
    { name: 'Island Drive', description: 'Convertibles and small cars near the beach.', address: '3 Example Road', district: 'Thalang', province: 'Phuket', tel: '000-000-0003' }
];

const seed = async () => {
    const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
    if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
        throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD in config/config.env first');
    }

    await connectDB();

    if (!(await User.exists({ email: ADMIN_EMAIL }))) {
        await User.create({ name: 'Admin', phonenum: '000-000-0000', email: ADMIN_EMAIL, password: ADMIN_PASSWORD, role: 'admin' });
        console.log('Admin account created');
    }

    for (const provider of sampleProviders) {
        await Carprovider.updateOne({ name: provider.name }, { $setOnInsert: provider }, { upsert: true });
    }
    console.log(`${sampleProviders.length} sample car providers ready`);
};

seed()
    .catch((err) => {
        console.error(err.message);
        process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());
