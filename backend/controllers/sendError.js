// Bad input is the client's fault (400). Anything else is ours (500), and its details stay in the log.
module.exports = (res, err, msg) => {
    if (err.name === 'ValidationError' || err.name === 'CastError') {
        return res.status(400).json({ success: false, msg: err.message });
    }
    if (err.code === 11000) {
        return res.status(400).json({ success: false, msg: 'This value is already in use' });
    }
    console.error(err);
    return res.status(500).json({ success: false, msg });
};
