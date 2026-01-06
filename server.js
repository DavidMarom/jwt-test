// Step 1: Import required modules
const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Step 2: Initialize Express app
const app = express();
const PORT = process.env.PORT || 3000;

// Step 3: Middleware to parse JSON bodies
app.use(express.json());

// Step 4: In-memory user storage (for demonstration purposes)
// In a real application, you would use a database
const users = [];

// Step 5: JWT Secret (in production, use a strong secret and store it securely)
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Step 6: Middleware function to verify JWT token
// This middleware will be used to protect routes
const authenticateToken = (req, res, next) => {
    // Step 6a: Get the token from the Authorization header
    // Format: "Bearer <token>"
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Extract token after "Bearer "

    // Step 6b: If no token is provided, return 401 Unauthorized
    if (!token) {
        return res.status(401).json({ error: 'Access token required' });
    }

    // Step 6c: Verify the token using the secret
    jwt.verify(token, JWT_SECRET, (err, user) => {
        // Step 6d: If token is invalid or expired, return 403 Forbidden
        if (err) {
            return res.status(403).json({ error: 'Invalid or expired token' });
        }

        // Step 6e: If token is valid, attach user info to request and continue
        req.user = user;
        next();
    });
};

// Step 7: Signup Route - Create a new user
app.post('/signup', async (req, res) => {
    try {
        // Step 7a: Extract username and password from request body
        const { username, password } = req.body;

        // Step 7b: Validate input
        if (!username || !password) {
            return res.status(400).json({ error: 'Username and password are required' });
        }

        // Step 7c: Check if user already exists
        const existingUser = users.find(u => u.username === username);
        if (existingUser) {
            return res.status(400).json({ error: 'Username already exists' });
        }

        // Step 7d: Hash the password before storing (never store plain passwords!)
        const hashedPassword = await bcrypt.hash(password, 10);

        // Step 7e: Create new user object
        const newUser = {
            id: users.length + 1,
            username: username,
            password: hashedPassword // Store hashed password, not plain text
        };

        // Step 7f: Save user to in-memory storage
        users.push(newUser);

        // Step 7g: Generate JWT token for the new user
        // Token payload contains user info (don't include sensitive data like password)
        const token = jwt.sign(
            { id: newUser.id, username: newUser.username },
            JWT_SECRET,
            { expiresIn: '1h' } // Token expires in 1 hour
        );

        // Step 7h: Return success response with token
        res.status(201).json({
            message: 'User created successfully',
            token: token,
            user: { id: newUser.id, username: newUser.username }
        });
    } catch (error) {
        // Step 7i: Handle any errors
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Step 8: Signin Route - Authenticate existing user
app.post('/signin', async (req, res) => {
    try {
        // Step 8a: Extract username and password from request body
        const { username, password } = req.body;

        // Step 8b: Validate input
        if (!username || !password) {
            return res.status(400).json({ error: 'Username and password are required' });
        }

        // Step 8c: Find user by username
        const user = users.find(u => u.username === username);
        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Step 8d: Compare provided password with stored hashed password
        const isValidPassword = await bcrypt.compare(password, user.password);
        if (!isValidPassword) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Step 8e: If password is correct, generate JWT token
        const token = jwt.sign(
            { id: user.id, username: user.username },
            JWT_SECRET,
            { expiresIn: '1h' } // Token expires in 1 hour
        );

        // Step 8f: Return success response with token
        res.json({
            message: 'Sign in successful',
            token: token,
            user: { id: user.id, username: user.username }
        });
    } catch (error) {
        // Step 8g: Handle any errors
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Step 9: Protected Route - Example of a route that requires authentication
app.get('/protected', authenticateToken, (req, res) => {
    // Step 9a: This route is protected by the authenticateToken middleware
    // If the request reaches here, the token was valid
    // The user info is available in req.user (set by authenticateToken middleware)

    // Step 9b: Return protected data
    res.json({
        message: 'This is a protected route',
        user: req.user, // User info from the verified token
        data: 'You have successfully accessed protected content!'
    });
});

// Step 10: Start the server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
    console.log('\nAvailable routes:');
    console.log('  POST /signup - Create a new user');
    console.log('  POST /signin - Sign in with existing user');
    console.log('  GET  /protected - Access protected route (requires JWT token)');
});

