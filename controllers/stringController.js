// controllers/stringController.js
const stringService = require('../services/stringService');

async function createString(req, res) {
    const { value } = req.body;

    if (!value) {
        return res.status(400).json({ message: 'Missing "value" field in request body' });
    }

    if (typeof value !== 'string') {
        return res.status(422).json({ message: '"value" should be a string' });
    }

    try {
        const stringRecord = await stringService.createString(value);
        res.status(201).json(stringRecord);
    } catch (error) {
        if (error.message === 'String already exists in the system') {
            return res.status(409).json({ message: 'String already exists in the system' });
        }
        res.status(500).json({ message: 'Error storing data in Redis' });
    }
}

async function getString(req, res) {
    const value = req.params.string_value;
    const sha256Hash = crypto.createHash('sha256').update(value).digest('hex');

    try {
        const record = await stringService.getString(sha256Hash);
        res.status(200).json(record);
    } catch (error) {
        res.status(404).json({ message: 'String does not exist in the system' });
    }
}

async function getAllStrings(req, res) {
    const { is_palindrome, min_length, max_length, word_count, contains_character } = req.query;

    const filters = {
        is_palindrome,
        min_length: min_length ? parseInt(min_length) : undefined,
        max_length: max_length ? parseInt(max_length) : undefined,
        word_count: word_count ? parseInt(word_count) : undefined,
        contains_character,
    };

    try {
        const filteredStrings = await stringService.getAllStrings(filters);
        res.status(200).json({
            data: filteredStrings,
            count: filteredStrings.length,
            filters_applied: filters,
        });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching strings from Redis' });
    }
}

async function deleteString(req, res) {
    const value = req.params.string_value;
    const sha256Hash = crypto.createHash('sha256').update(value).digest('hex');

    try {
        await stringService.deleteString(sha256Hash);
        res.status(204).send(); // No content
    } catch (error) {
        res.status(404).json({ message: 'String does not exist in the system' });
    }
}

module.exports = {
    createString,
    getString,
    getAllStrings,
    deleteString
};
