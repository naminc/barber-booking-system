const prisma = require("../src/config/prisma");
const bcrypt = require("bcrypt");

const parseDate = (value) => new Date(`${value.replace(" ", "T")}+07:00`);

const settings = {
  id: 1,
  title: "Barber Booking Test",
  keywords: "barber, booking, hair, salon, cắt tóc nam",
  description: "barber, booking, hair, salon, cắt tóc nam",
  domain: "localhost:5173",
  websiteName: "NAMINC",
  slogan: "Phong cách - Tinh tế - Đẳng cấp Barber Việt",
  owner: "Ngo Dinh Nam",
  developer: "naminc",
  email: "admin@naminc.dev",
  phone: "(+84) 347 101 143",
  address: "615 Âu Cơ, Phú Trung, Tân Phú, TP.HCM",
  iframeGoogleMap:
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3643.0642405995764!2d106.7411711746981!3d10.842647089310137!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x317527c64a18e851%3A0x80ec03330791ae1!2zUlBWViszR1EsIDMgxJAuIFPhu5EgMzAsIExpbmggxJDDtG5nLCBUaOG7pyDEkOG7qWMsIEjhu5MgQ2jDrSBNaW5oIDcwMDAwMCwgVmnhu4d0IE5hbQ!5e1!3m2!1svi!2s!4v1760080336180!5m2!1svi!2s",
  created_at: parseDate("2025-10-08 02:22:11"),
  updated_at: parseDate("2025-10-18 21:36:09"),
};

const adminUser = {
  id: 1,
  name: "Ngo Dinh Nam",
  email: "admin@naminc.dev",
  role: "admin",
  phone: "0347101143",
  status: "active",
  created_at: parseDate("2025-10-09 03:00:04"),
  updated_at: parseDate("2025-10-21 07:29:58"),
};

const services = [
  {
    id: 1,
    name: "Cắt tóc cơ bản",
    description:
      "Kiểu tóc gọn gàng, phù hợp với khuôn mặt và phong cách của bạn. Dành cho những quý ông ưa sự chỉnh chu.",
    price: 60000,
    duration: 30,
    image: "/seed-uploads/service-cut-basic.png",
    status: "active",
    created_at: parseDate("2025-10-22 17:35:56"),
    updated_at: parseDate("2025-10-22 17:42:04"),
  },
  {
    id: 2,
    name: "Cạo râu truyền thống",
    description:
      "Trải nghiệm cảm giác thư giãn với dao cạo chuyên dụng và tay nghề chuẩn Barber.",
    price: 50000,
    duration: 20,
    image: "/seed-uploads/service-shave-traditional.png",
    status: "active",
    created_at: parseDate("2025-10-22 17:38:04"),
    updated_at: parseDate("2025-10-22 17:43:27"),
  },
  {
    id: 3,
    name: "Gội đầu & tạo kiểu",
    description:
      "Gội đầu thư giãn với tinh dầu tự nhiên, sấy tạo kiểu sang trọng và lịch lãm.",
    price: 80000,
    duration: 45,
    image: "/seed-uploads/service-wash-style.png",
    status: "active",
    created_at: parseDate("2025-10-22 17:39:54"),
    updated_at: parseDate("2025-10-22 17:42:36"),
  },
  {
    id: 4,
    name: "Phục hồi tóc",
    description:
      "Dưỡng tóc chuyên sâu giúp tóc khỏe mạnh, bóng mượt và phục hồi hư tổn hiệu quả.",
    price: 120000,
    duration: 60,
    image: "/seed-uploads/service-hair-repair.png",
    status: "active",
    created_at: parseDate("2025-10-22 17:43:18"),
    updated_at: parseDate("2025-10-22 17:43:18"),
  },
  {
    id: 5,
    name: "Tỉa & tạo kiểu râu",
    description:
      "Chăm sóc râu chuyên nghiệp, tỉa gọn và tạo hình phù hợp với khuôn mặt của bạn.",
    price: 100000,
    duration: 40,
    image: "/seed-uploads/service-beard-trim.png",
    status: "active",
    created_at: parseDate("2025-10-22 17:44:00"),
    updated_at: parseDate("2025-10-22 17:44:00"),
  },
];

const staff = [
  {
    id: 1,
    name: "Anh Nam",
    specialization: "Cắt râu mày",
    phone: "0347101143",
    experience: "1-2 năm",
    image: "/seed-uploads/staff-anh-nam.jpg",
    status: "active",
    created_at: parseDate("2025-10-23 07:07:11"),
    updated_at: parseDate("2025-11-05 06:40:58"),
  },
  {
    id: 2,
    name: "Anh Khoa",
    specialization: "Tất cả dịch vụ",
    phone: "0347101143",
    experience: "Dưới 1 năm",
    image: "/seed-uploads/staff-anh-khoa.jpg",
    status: "active",
    created_at: parseDate("2025-10-23 07:13:24"),
    updated_at: parseDate("2025-10-23 07:13:24"),
  },
];

async function main() {
  const adminPasswordHash = await bcrypt.hash("naminc", 10);

  await prisma.settings.upsert({
    where: { id: settings.id },
    update: settings,
    create: settings,
  });

  await prisma.users.upsert({
    where: { email: adminUser.email },
    update: {
      name: adminUser.name,
      password: adminPasswordHash,
      role: adminUser.role,
      phone: adminUser.phone,
      status: adminUser.status,
      updated_at: adminUser.updated_at,
    },
    create: {
      ...adminUser,
      password: adminPasswordHash,
    },
  });

  for (const service of services) {
    await prisma.services.upsert({
      where: { id: service.id },
      update: service,
      create: service,
    });
  }

  for (const member of staff) {
    await prisma.staff.upsert({
      where: { id: member.id },
      update: member,
      create: member,
    });
  }

  console.log("Seeded settings, admin user, services, and staff.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
