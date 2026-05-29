const prisma = require("../config/prisma");

const Contact = {
  async create(data) {
    const contact = await prisma.contacts.create({ data });
    return contact.id;
  },

  async getAll() {
    return await prisma.contacts.findMany({
      orderBy: { created_at: "desc" },
    });
  },

  async getById(id) {
    const contactId = Number(id);
    if (!Number.isInteger(contactId)) {
      return undefined;
    }

    return await prisma.contacts.findUnique({
      where: { id: contactId },
    });
  },

  async delete(id) {
    const contactId = Number(id);
    if (!Number.isInteger(contactId)) {
      return { affectedRows: 0 };
    }

    try {
      await prisma.contacts.delete({
        where: { id: contactId },
      });
      return { affectedRows: 1 };
    } catch (error) {
      if (error.code === "P2025") {
        return { affectedRows: 0 };
      }
      throw error;
    }
  },

  async updateStatus(id, status) {
    const contactId = Number(id);
    if (!Number.isInteger(contactId)) {
      return { affectedRows: 0 };
    }

    try {
      await prisma.contacts.update({
        where: { id: contactId },
        data: { status },
      });
      return { affectedRows: 1 };
    } catch (error) {
      if (error.code === "P2025") {
        return { affectedRows: 0 };
      }
      throw error;
    }
  },
};

module.exports = Contact;
