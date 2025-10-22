// app.js
const express = require('express');
const bodyParser = require('body-parser');
const stringRoutes = require('./routes/stringRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(bodyParser.json());
app.use('/api', stringRoutes);

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
