const express = require('express');
const path = require('path');

const app = express();
const PORT = 3000;

// Serve static files
app.use(express.static('public'));

// Serve the simple HTML test
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'simple-test.html'));
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Frontend server is running' });
});

app.listen(PORT, () => {
  console.log('🎨 MoodMeme Frontend Server Started!');
  console.log(`🌐 Open http://localhost:${PORT} to test your meme generator`);
  console.log('✨ Backend is running on http://localhost:3001');
  console.log('\n🎯 Ready to create memes!');
});