const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET;

// Middleware to verify JWT token
const authMiddleware = (req, res, next) => {
  try {
    // 1. Get the token from the Authorization header
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
      return res.status(401).send({ message: 'No token provided' });
    }

    // 2. The header should be in format: "Bearer <token>"
    const token = authHeader.split(' ')[1]; // Get the token part
    
    if (!token) {
      return res.status(401).send({ message: 'Invalid token format' });
    }

    // 3. Verify the token using our secret
    const decoded = jwt.verify(token, JWT_SECRET);
    
    // 4. The decoded token contains the payload we set during login
    // It should have userId and email
    req.userId = decoded.userId;
    req.userEmail = decoded.email;
    
    // 5. Call next() to proceed to the route handler
    next();
    
  } catch (error) {
    // If verification fails (token expired, invalid, etc.)
    return res.status(401).send({ message: 'Invalid or expired token' });
  }
};

module.exports = authMiddleware;
