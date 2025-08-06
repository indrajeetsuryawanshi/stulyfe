const express = require('express');
const userRoute = require('./routes/userRoute');
const initDb = require('./config/initDb');

const app = express();
app.use(express.json());

initDb();

app.use('/api/auth',userRoute );

app.listen(3000, () => {
  console.log('Server running on http://localhost:3000');
});