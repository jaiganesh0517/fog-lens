
const createUser = (userData) => {
  return {
    userId: userData.userId,
    name: userData.name,
    email: userData.email.toLowerCase(),
    password: userData.password, // Store bcrypt hash only
    role: userData.role || "user",
    createdAt: new Date().toISOString(),
  };
};

module.exports = { createUser };
