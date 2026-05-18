import express, { json } from 'express';
import { PORT } from './config.js';
import cookieParser from 'cookie-parser';

const app = express();

app.set('view engine', 'ejs');
app.use(json());
app.use(cookieParser());

app.use((req, res, next) => {
    const token = req.cookies.accsess_token;
    req.session = { user: null }

    try {
        const data = jwt.verify(token, SECREAT_KEY);
        req.session.user = data;
    } catch (error) {
        // No token or invalid token, user remains null
    }

    next();

});


app.get('/', (req, res) => {
    const { user } = req.session;
    res.render('index', { user });
    // res.render('index', { user: req.session.user });
});

app.post('/register', async (req, res) => {
    const { username, password } = req.body;
    try {
        const user = await UserRepository.createUser(username, password);
        res.status(201).json({ id: user.id });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});


app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});