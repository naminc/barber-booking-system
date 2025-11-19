const Service = require("../models/Service");

exports.getAllService = async (options = {}) => {
  // Nếu có options, sử dụng pagination
  if (Object.keys(options).length > 0) {
    return await Service.getAll(options);
  }
  // Nếu không có options, trả về tất cả (backward compatibility)
  return await Service.getAllSimple();
};
exports.getServiceById = async (id) => {
  return await Service.getById(id);
};
exports.createService = async (data) => {
  return await Service.create(data);
};
exports.updateService = async (id, data) => {
  return await Service.update(id, data);
};
exports.deleteService = async (id) => {
  return await Service.delete(id);
};
