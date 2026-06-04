const contactService = require("../services/contactService");
const apiResponse = require("../utils/apiResponse");
const asyncHandler = require("../utils/asyncHandler");

exports.getAll = asyncHandler(async (req, res) => {
  const contacts = await contactService.getAllContacts();
  return apiResponse.success(res, contacts, "Lấy danh sách liên hệ thành công", 200, {
    contacts,
  });
});

exports.getById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const contact = await contactService.getContactById(id);

  if (!contact) {
    return apiResponse.notFound(res, "Liên hệ không tồn tại");
  }

  return apiResponse.success(res, contact, "Lấy thông tin liên hệ thành công", 200, {
    contact,
  });
});

exports.create = asyncHandler(async (req, res) => {
  const { name, email, phone, subject, message } = req.body;

  if (!name || !email || !phone || !message) {
    return apiResponse.validationError(
      res,
      "Vui lòng điền đầy đủ thông tin"
    );
  }

  const contactId = await contactService.createContact({
    name,
    email,
    phone,
    subject: subject || "Liên hệ từ website",
    message,
  });

  return apiResponse.success(
    res,
    { contactId },
    "Gửi liên hệ thành công! Chúng tôi sẽ phản hồi sớm nhất.",
    201,
    { contactId }
  );
});

exports.delete = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const contact = await contactService.getContactById(id);

  if (!contact) {
    return apiResponse.notFound(res, "Liên hệ không tồn tại");
  }

  await contactService.deleteContact(id);
  return apiResponse.deleted(res, "Xóa liên hệ thành công");
});

exports.updateStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!status || !["unread", "read"].includes(status)) {
    return apiResponse.validationError(res, "Trạng thái không hợp lệ");
  }

  const contact = await contactService.getContactById(id);
  if (!contact) {
    return apiResponse.notFound(res, "Liên hệ không tồn tại");
  }

  const result = await contactService.updateContactStatus(id, status);
  return apiResponse.success(
    res,
    result,
    "Cập nhật trạng thái thành công",
    200,
    { contact: result }
  );
});
