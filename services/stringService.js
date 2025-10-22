// services/stringService.js
const crypto = require('crypto');
const client = require('../model/stringModel')

function analyzeString(value) {
    const length = value.length;
    const isPalindrome = value.toLowerCase() === value.split('').reverse().join('').toLowerCase();
    const uniqueCharacters = new Set(value.toLowerCase()).size;
    const wordCount = value.split(/\s+/).length;
    const sha256Hash = crypto.createHash('sha256').update(value).digest('hex');
    const characterFrequencyMap = {};
    value.split('').forEach((char) => {
        characterFrequencyMap[char] = (characterFrequencyMap[char] || 0) + 1;
    });

    return {
        length,
        is_palindrome: isPalindrome,
        unique_characters: uniqueCharacters,
        word_count: wordCount,
        sha256_hash: sha256Hash,
        character_frequency_map: characterFrequencyMap,
    };
}

function getTimestamp() {
    return new Date().toISOString();
}

async function createString(value) {
    const sha256Hash = crypto.createHash('sha256').update(value).digest('hex');
    
    return new Promise((resolve, reject) => {
        // Check if the string already exists in Redis
        client.exists(sha256Hash, (err, exists) => {
            if (err) reject(err);
            if (exists) return reject(new Error('String already exists in the system'));
            
            const properties = analyzeString(value);
            const stringRecord = {
                id: sha256Hash,
                value,
                properties,
                created_at: getTimestamp(),
            };
            
            // Store the string in Redis
            client.hmset(sha256Hash, stringRecord, (err, reply) => {
                if (err) reject(err);
                resolve(stringRecord);
            });
        });
    });
}

async function getString(sha256Hash) {
    return new Promise((resolve, reject) => {
        client.hgetall(sha256Hash, (err, record) => {
            if (err || !record) reject(new Error('String not found'));
            resolve(record);
        });
    });
}

async function getAllStrings(filters) {
    return new Promise((resolve, reject) => {
        client.keys('*', (err, keys) => {
            if (err) reject(err);

            let filteredStrings = [];
            keys.forEach((key, index) => {
                client.hgetall(key, (err, record) => {
                    if (err) return;

                    const props = JSON.parse(record.properties);

                    // Apply filtering logic
                    let match = true;

                    if (filters.is_palindrome && props.is_palindrome !== JSON.parse(filters.is_palindrome)) match = false;
                    if (filters.min_length && props.length < filters.min_length) match = false;
                    if (filters.max_length && props.length > filters.max_length) match = false;
                    if (filters.word_count && props.word_count !== filters.word_count) match = false;
                    if (filters.contains_character && !record.value.includes(filters.contains_character)) match = false;

                    if (match) filteredStrings.push(record);

                    // If it's the last record, resolve the promise
                    if (index === keys.length - 1) {
                        resolve(filteredStrings);
                    }
                });
            });
        });
    });
}

async function deleteString(sha256Hash) {
    return new Promise((resolve, reject) => {
        client.del(sha256Hash, (err, reply) => {
            if (err || reply === 0) reject(new Error('String not found'));
            resolve();
        });
    });
}

module.exports = {
    createString,
    getString,
    getAllStrings,
    deleteString
};
