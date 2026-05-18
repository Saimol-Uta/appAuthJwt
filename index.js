import express, { json } from 'express';
import { PORT } from './config.js';

const app = express();

app.set('view engine', 'ejs');
app.use(json());

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});