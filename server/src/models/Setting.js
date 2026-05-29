const prisma = require("../config/prisma");

const Setting = {
  async get() {
    return await prisma.settings.findUnique({
      where: { id: 1 },
    });
  },

  async update(data) {
    try {
      await prisma.settings.update({
        where: { id: 1 },
        data,
      });
      return true;
    } catch (error) {
      if (error.code === "P2025") {
        return false;
      }
      throw error;
    }
  },
};

module.exports = Setting;
