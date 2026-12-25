const path = require('path');
require('dotenv').config({ path: path.join(__dirname, 'config', 'config.env') });

const app = require('./app');
const connectDB = require('./config/db');

for (const name of ['MONGO_URI', 'JWT_SECRET']) {
    if (!process.env[name]) {
        throw new Error(`Missing environment variable: ${name}`);
    }
}

connectDB().catch((err) => {
    console.error(`Cannot connect to MongoDB: ${err.message}`);
    process.exit(1);
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`API running on port ${PORT}`));

module.exports = app;
