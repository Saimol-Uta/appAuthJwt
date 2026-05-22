import express, { json } from 'express';
import jwt from 'jsonwebtoken';
import { PORT, SECREAT_KEY } from './config.js';
import cookieParser from 'cookie-parser';
import { UserRepository } from './user-repository.js';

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
    res.render('index', { username: user?.username });
});

app.get('/protected', (req, res) => {
    const { user } = req.session;

    if (!user) {
        return res.redirect('/');
    }

    res.render('protected', user);
});

app.post('/register', async (req, res) => {
    const { username, password } = req.body;
    try {
        const user = await UserRepository.createUser(username, password);
        res.status(201).json({ id: user._id, username: user.username });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.post('/login', async (req, res) => {
    const { username, password } = req.body;
    try {
        const user = await UserRepository.loginUser(username, password);
        const token = jwt.sign({ id: user._id, username: user.username }, SECREAT_KEY, { expiresIn: '1h' });
        res.cookie('accsess_token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 1000 * 60 * 60, // 1 hour
        })
            .status(200)
            .json({ user });
    }
    catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.post('/logout', (req, res) => {
    res.clearCookie('accsess_token').json({ message: 'Logged out successfully' });
    res.sendStatus(204);
});


app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

