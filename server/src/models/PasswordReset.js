const crypto = require("crypto");
const prisma = require("../config/prisma");

const PasswordReset = {
  async createToken(userId) {
    const token = crypto.randomBytes(32).toString("hex");

    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 1);

    await prisma.$transaction([
      prisma.password_resets.deleteMany({
        where: { user_id: Number(userId) },
      }),
      prisma.password_resets.create({
        data: {
          user_id: Number(userId),
          token,
          expires_at: expiresAt,
        },
      }),
    ]);

    return token;
  },

  async findByToken(token) {
    return await prisma.password_resets.findFirst({
      where: {
        token,
        expires_at: {
          gt: new Date(),
        },
      },
    });
  },

  async deleteToken(token) {
    await prisma.password_resets.deleteMany({
      where: { token },
    });
  },

  async deleteUserTokens(userId) {
    await prisma.password_resets.deleteMany({
      where: { user_id: Number(userId) },
    });
  },
};

module.exports = PasswordReset;
