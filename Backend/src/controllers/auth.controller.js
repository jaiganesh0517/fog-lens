const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { randomUUID } = require("crypto");

const dynamoDB = require("../config/dynamodb");
const { getRedis } = require("../config/redis");

const { PutCommand, GetCommand } = require("@aws-sdk/lib-dynamodb");

const { createUser } = require("../models/user.model");

const USERS_TABLE = "FogGuard_Users";

// ================= REGISTER =================
const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await dynamoDB.send(
      new GetCommand({
        TableName: USERS_TABLE,
        Key: { email: normalizedEmail },
      }),
    );

    if (existingUser.Item) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = createUser({
      userId: randomUUID(),
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: "user",
    });

    await dynamoDB.send(
      new PutCommand({
        TableName: USERS_TABLE,
        Item: user,
        ConditionExpression: "attribute_not_exists(email)",
      }),
    );

    return res.status(201).json({
      success: true,
      message: "Registration successful",
      user: {
        userId: user.userId,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    if (error.name === "ConditionalCheckFailedException") {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    console.error("Registration error:", error);

    return res.status(500).json({
      success: false,
      message: "Registration failed",
    });
  }
};

// ================= LOGIN =================
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const normalizedEmail = email.trim().toLowerCase();

    const result = await dynamoDB.send(
      new GetCommand({
        TableName: USERS_TABLE,
        Key: { email: normalizedEmail },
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

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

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
      message: "Login successful",
      token,
      user: {
        userId: user.userId,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Login failed",
    });
  }
};

// ================= LOGOUT =================
const logoutUser = async (req, res) => {
  try {
    const { jti, exp } = req.user;

    const currentTime = Math.floor(Date.now() / 1000);

    const remainingTime = exp - currentTime;

    if (remainingTime > 0) {
      const redis = await getRedis();

      await redis.set(
        `fogguard:blacklist:${jti}`,
        "revoked",
        "EX",
        remainingTime,
      );
    }

    return res.status(200).json({
      success: true,
      message: "Logout successful",
    });
  } catch (error) {
    console.error("Logout error:", error.message);

    return res.status(503).json({
      success: false,
      message: "Logout temporarily unavailable",
    });
  }
};

module.exports = {
  registerUser,
  loginUser,
  logoutUser,
};
