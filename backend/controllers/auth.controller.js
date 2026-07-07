import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { getMockMode, mockDb } from '../config/db.js';

const JWT_SECRET = process.env.JWT_SECRET || 'default_secret_dev_key_12345';

// Helper to generate JWT Token
const generateToken = (userId, username) => {
  return jwt.sign({ id: userId, username }, JWT_SECRET, { expiresIn: '7d' });
};

// POST /signup
export const signup = async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }

  try {
    const isMock = getMockMode();
    let userExists = false;

    // Check if user already exists
    if (isMock) {
      userExists = mockDb.users.some(u => u.username.toLowerCase() === username.toLowerCase());
    } else {
      const existingUser = await User.findOne({ username: { $regex: new RegExp(`^${username}$`, 'i') } });
      userExists = !!existingUser;
    }

    if (userExists) {
      return res.status(400).json({ error: 'Username is already taken' });
    }

    // Hash the password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    let newUser;
    if (isMock) {
      // Create mock user
      const mockId = (mockDb.users.length + 1).toString() + 'a1b2c3d4e5f6';
      newUser = {
        _id: mockId,
        username,
        passwordHash,
        savedArticles: []
      };
      mockDb.users.push(newUser);
      console.log(`Mock user registered: ${username} (ID: ${mockId})`);
    } else {
      // Create MongoDB user
      newUser = new User({
        username,
        passwordHash,
        savedArticles: []
      });
      await newUser.save();
    }

    // Generate Token
    const token = generateToken(newUser._id.toString(), newUser.username);

    return res.status(201).json({
      message: 'Registration successful',
      token,
      user: {
        id: newUser._id.toString(),
        username: newUser.username
      }
    });

  } catch (error) {
    console.error('Signup error:', error);
    return res.status(500).json({ error: 'Internal server error during registration' });
  }
};

// POST /login
export const login = async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }

  try {
    const isMock = getMockMode();
    let user = null;

    if (isMock) {
      user = mockDb.users.find(u => u.username.toLowerCase() === username.toLowerCase());
    } else {
      user = await User.findOne({ username: { $regex: new RegExp(`^${username}$`, 'i') } });
    }

    if (!user) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }

    // Verify Password
    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }

    // Generate Token
    const token = generateToken(user._id.toString(), user.username);

    return res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id.toString(),
        username: user.username
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ error: 'Internal server error during login' });
  }
};
