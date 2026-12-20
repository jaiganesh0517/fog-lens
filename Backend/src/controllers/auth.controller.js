const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { randomUUID } = require("crypto");

const { GetCommand, PutCommand } = require("@aws-sdk/lib-dynamodb");

const dynamoDB = require("../config/dynamodb");
const { getRedis } = require("../config/redis");
const { createUser } = require("../models/user.model");

const USERS_TABLE = process.env.USERS_TABLE || "users";

// ========================================
// DYNAMODB PRIMARY KEY
// ========================================

const userKey = (email) => ({
  PK: `USER#${email}`,
  SK: "PROFILE",
});

// ========================================
// REGISTER USER
// ========================================

const registerUser = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    const normalizedEmail = email.trim().toLowerCase();

    // Check if user already exists
    const existingUser = await dynamoDB.send(
      new GetCommand({
        TableName: USERS_TABLE,
        Key: userKey(normalizedEmail),
        ConsistentRead: true,
      }),
    );

    if (existingUser.Item) {
      return res.status(409).json({
        success: false,
        message: "User already exists",
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user object
    const user = createUser({
      userId: randomUUID(),
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: "user",
    });

    // Save user in DynamoDB
    await dynamoDB.send(
      new PutCommand({
        TableName: USERS_TABLE,
        Item: {
          ...user,
          ...userKey(normalizedEmail),
        },
        ConditionExpression: "attribute_not_exists(PK)",
      }),
    );

    return res.status(201).json({
      success: true,
      message: "FogLens registration successful",
      user: {
        userId: user.userId,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    if (error.name === "ConditionalCheckFailedException") {
      return res.status(409).json({
        success: false,
        message: "User already exists",
      });
    }

    next(error);
  }
};

// ========================================
// LOGIN USER
// ========================================

const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const normalizedEmail = email.trim().toLowerCase();

    // Find user in DynamoDB
    const result = await dynamoDB.send(
      new GetCommand({
        TableName: USERS_TABLE,
        Key: userKey(normalizedEmail),
        ConsistentRead: true,
      }),
    );

    const user = result.Item;

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(
      password,
      user.password,
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        userId: user.userId,
        email: user.email,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        algorithm: "HS256",
        expiresIn: process.env.JWT_EXPIRES_IN || "7d",
        jwtid: randomUUID(),
      },
    );

    return res.status(200).json({
      success: true,
      message: "FogLens login successful",
      token,
      user: {
        userId: user.userId,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ========================================
// LOGOUT USER
// ========================================

const logoutUser = async (req, res, next) => {
  try {
    const { jti, exp } = req.user;

    // Calculate remaining token lifetime
    const currentTime = Math.floor(Date.now() / 1000);
    const remainingTime = exp - currentTime;

    if (remainingTime <= 0) {
      return res.status(401).json({
        success: false,
        message: "Token already expired",
      });
    }

    // Blacklist token in Redis
    try {
      const redis = await getRedis();

      await redis.set(
        `foglens:blacklist:${jti}`,
        "revoked",
        "EX",
        remainingTime,
      );
    } catch (error) {
      console.error("FogLens Redis error:", error.message);

      return res.status(503).json({
        success: false,
        message: "Logout service temporarily unavailable",
      });
    }

    return res.status(200).json({
      success: true,
      message: "FogLens logout successful",
    });
  } catch (error) {
    next(error);
  }
};

// ========================================
// EXPORT CONTROLLERS
// ========================================

module.exports = {
  registerUser,
  loginUser,
  logoutUser,
};