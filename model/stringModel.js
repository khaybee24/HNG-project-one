const { createClient } = require('@redis/client');  // Ensure you're using the correct import for v4.x

// Set up Redis client
const client = createClient({
    url: `redis://${process.env.REDIS_STRING || 'localhost'}:6379` // Use the URL format for v4.x
});

// Ensure to handle async connection
client.connect()
    .then(() => console.log("Redis connected"))
    .catch((err) => console.error("Error connecting to Redis", err));

// Event listener for error
client.on('error', (err) => {
    console.error('Error connecting to Redis:', err);
});

// Event listener for successful ping or other commands
client.on('ready', () => {
    console.log('Redis client is ready to accept commands');
});

// Check Redis connection status
async function checkConnection() {
    try {
        // Wait for ping to complete
        const pingResponse = await client.ping();
        console.log('Ping response:', pingResponse);
    } catch (err) {
        console.error('Error pinging Redis:', err);
    }
}

// Run the connection check once the client is ready
client.on('ready', checkConnection);

module.exports = client;
