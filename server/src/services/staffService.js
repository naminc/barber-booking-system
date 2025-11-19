const Staff = require("../models/Staff");

exports.getAllStaff = async (options) => {
  if (options) {
    // Use paginated version with filters
    return await Staff.getAll(options);
  } else {
    // Use simple version for backward compatibility
    return await Staff.getAllSimple();
  }
};

exports.getStaffById = async (id) => {
  return await Staff.getById(id);
};

exports.createStaff = async (data) => {
  return await Staff.create(data);
};

exports.updateStaff = async (id, data) => {
  return await Staff.update(id, data);
};

exports.deleteStaff = async (id) => {
  return await Staff.delete(id);
};

exports.getStaffStats = async () => {
  const total = await Staff.getStaffCount();
  const active = await Staff.getActiveStaffCount();
  const inactive = total - active;
  return { total, active, inactive };
};
