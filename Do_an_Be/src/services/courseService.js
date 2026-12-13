import Course from "../models/courses.js";
import { Op } from "sequelize";


export const getCoursesService = (query) => {
  return new Promise(async (resolve, reject) => {
    try {
      const where = {};

      // ---- Điều kiện lọc ----
      if (query.title) {
        where.title = { [Op.iLike]: `%${query.title.trim()}%` };
      }

      if (query.level) {
        where.level = query.level;
      }


      // ---- Phân trang ----
      const page = parseInt(query.page) || 1;
      const limit = parseInt(query.limit) || 10;
      const offset = (page - 1) * limit;

      // ---- Query ----
      const { rows, count } = await Course.findAndCountAll({
        where,
        order: [["updated_at", "DESC"]],
        limit,
        offset,
      });

      resolve({
        status: "OK",
        data: {
          data: rows,
          pagination: {
            total: count,
            page,
            limit,
            totalPages: Math.ceil(count / limit),
          },
        }
      });
    } catch (error) {
      reject({
        message: error.message,
        status: 'err'
      })
    }
  });
};

export const getLatestCoursesService = async () => {
  try {
    const courses = await Course.findAll({
      order: [["created_at", "DESC"]],
      limit: 6
    });
    return {
      status: "OK",
      data: courses
    };
  } catch (error) {
    return {
      status: "err",
      message: error.message
    };
  }
};

export const getCourseByIdService = async (id) => {
  return new Promise(async (resolve, reject) => {
    try {
      const course = await Course.findByPk(id);
      if (course) {
        resolve({
          status: 'OK',
          data: course
        });
      } else {
        reject({
          status: 'NOT_FOUND',
          message: 'Khóa học không tồn tại'
        });
      }
    } catch (error) {
      reject({
        message: error.message,
        status: 'err'
      });
    }
  });
};

export const createCourseService = async (courseData) => {
  return new Promise(async (resolve, reject) => {
    try {
      if (courseData.title) {
        const isCheckExist = await Course.findOne({ where: { title: courseData.title } });
        if (isCheckExist) {
          return reject({
            message: 'Đã tồn tại khóa học này',
            status: 'err'
          });
        }
      }

      const newCourse = await Course.create(courseData);
      resolve({
        status: 'OK',
        message: 'Tạo khóa học thành công',
        data: newCourse
      });
    } catch (error) {
      return reject({
        message: error.message,
        status: 'err'
      });
    }
  });
};

export const updateCourseService = async (id, courseData) => {
  return new Promise(async (resolve, reject) => {
    try {
      const course = await Course.findByPk(id);

      // Nếu không tìm thấy khóa học
      if (!course) {
        return reject({
          message: "Không tìm thấy khóa học",
          status: "err",
        });
      }

      // Nếu không có gì để update
      if (Object.keys(courseData).length === 0) {
        return reject({
          message: "Không có dữ liệu để cập nhật",
          status: "err",
        });
      }

      // Kiểm tra trùng title với khóa học khác
      if (courseData.title) {
        const isCheckExist = await Course.findOne({
          where: {
            id: { [Op.ne]: id },
            title: courseData.title,
          },
        });

        if (isCheckExist) {
          return reject({
            message: "Đã tồn tại khóa học này",
            status: "err",
          });
        }
      }

      // Cập nhật
      await course.update(courseData);

      resolve({
        status: "OK",
        message: "Cập nhật khóa học thành công",
        data: course,
      });
    } catch (error) {
      return reject({
        message: error.message,
        status: "err",
      });
    }
  });
};

export const deleteCourseService = async (id) => {
  return new Promise(async (resolve, reject) => {
    try {
      const findData = await Course.findByPk(id);

      if (!findData) {
        return reject({
          message: 'Không tìm thấy khóa học',
          status: 'err'
        });
      }

      await findData.destroy();

      resolve({
        status: 'OK',
        message: 'Xoá khóa học thành công'
      });
    } catch (error) {
      return reject({
        message: error.message,
        status: 'err'
      });
    }
  });
};
