require('dotenv').config();
const express = require('express');
const jwt = require('jsonwebtoken');

const app = express();
app.use(express.json());

// Namuna uchun foydalanuvchi
const USER = {
  email: 'admin@gmail.com',
  password: '123456',
};

// 1. Login endpoint
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;

  if (email !== USER.email || password !== USER.password) {
    return res.status(401).json({ message: 'Email yoki parol noto‘g‘ri' });
  }

  const token = jwt.sign(
    { email: USER.email },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );

  res.json({ token });
});

// 2. Guard (himoya) middleware
function authGuard(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Token berilmagan' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Token yaroqsiz yoki muddati tugagan' });
  }
}

// 3. Himoyalangan manzil (misol)
app.get('/api/profile', authGuard, (req, res) => {
  res.json({
    message: 'Himoyalangan ma’lumotga muvaffaqiyatli kirdingiz',
    user: req.user,
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server http://localhost:${PORT} portida ishlayapti`);
});
