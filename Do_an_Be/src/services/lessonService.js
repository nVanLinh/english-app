import { Op, QueryTypes } from "sequelize";
import Lesson from "../models/lessons.js";
import sequelize from "../config/database.js";
import Course from "../models/courses.js";

export const getLessonsService = (query) => {
  return new Promise(async (resolve, reject) => {
    try {
      const page = parseInt(query.page) || 1;
      const limit = parseInt(query.limit) || 10;
      const offset = (page - 1) * limit;

      // Lọc theo title và course_id nếu có
      let whereClause = "";
      let replacements = { limit, offset };
      let conditions = [];

      if (query.title) {
        conditions.push(`l.title ILIKE :title`);
        replacements.title = `%${query.title.trim()}%`;
      }

      if (query.course_id) {
        conditions.push(`l.course_id = :course_id`);
        replacements.course_id = query.course_id;
      }

      if (conditions.length > 0) {
        whereClause = `WHERE ${conditions.join(' AND ')}`;
      }

      // Query dữ liệu lessons
      const rows = await sequelize.query(
        `
        SELECT 
          l.* ,
          c.title AS course_title
        FROM lessons l
        JOIN courses c ON l.course_id  = c.id
        ${whereClause}
        ORDER BY l.updated_at DESC
        LIMIT :limit OFFSET :offset
        `,
        {
          replacements,
          type: QueryTypes.SELECT,
        }
      );

      // Query tổng số bản ghi
      const countResult = await sequelize.query(
        `
        SELECT COUNT(*)::int AS count
        FROM lessons l
        JOIN courses c ON l.course_id = c.id
        ${whereClause}
        `,
        {
          replacements,
          type: QueryTypes.SELECT,
        }
      );

      const count = countResult[0]?.count || 0;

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
        },
      });
    } catch (error) {
      return reject({
        message: error.message,
        status: "err",
      });
    }
  });
};

export const getLessonByIdService = async (id) => {
  return new Promise(async (resolve, reject) => {
    try {
      const lesson = await Lesson.findByPk(id);
      if (lesson) {
        resolve({
          status: 'OK',
          data: lesson
        });
      } else {
        return reject({
          status: 'NOT_FOUND',
          message: 'Bài học không tồn tại'
        });
      }
    } catch (error) {
      return reject({
        message: error.message,
        status: 'err'
      });
    }
  });
}

export const getLessonsByCourseIdService = async (course_id) => {
  try {
    const lessons = await Lesson.findAll({
      where: { course_id },
      order: [["sort_order", "ASC"], ["id", "ASC"]] // Sắp xếp theo sort_order, nếu null thì theo id
    });
    return {
      status: "OK",
      data: lessons
    };
  } catch (error) {
    return {
      status: "err",
      message: error.message
    };
  }
};

export const createLessonService = async (data) => {
  return new Promise(async (resolve, reject) => {
    try {
      if (data.course_id && data.title) {
        const isCheckExist = await Lesson.findOne({
          where: {
            title: data.title,
            course_id: data.course_id
          }
        });
        if (isCheckExist) {
          return reject({
            message: 'Đã tồn tại bài học này trong khóa học',
            status: 'err'
          });
        }
      }
      
      // Tự động set sort_order nếu không có
      if (!data.sort_order && data.course_id) {
        const maxSortOrder = await Lesson.max('sort_order', {
          where: { course_id: data.course_id }
        });
        data.sort_order = (maxSortOrder || 0) + 1;
      }
      
      const newLesson = await Lesson.create(data);


      if (data.course_id) {
        const set = await Course.findByPk(data.course_id);
        if (set) {
          // Cập nhật tổng số bài học
          const totalLessons = await Lesson.count({ where: { course_id: data.course_id } });
          await set.update({
            total_lessons: totalLessons
          });
        }
      }

      resolve({
        status: 'OK',
        message: 'Tạo bài học thành công',
        data: newLesson
      });
    } catch (error) {
      return reject({
        message: error.message,
        status: 'err'
      });
    }
  });
}

export const updateLessonService = async (id, data) => {
  return new Promise(async (resolve, reject) => {
    try {
      const lesson = await Lesson.findByPk(id);
      if (!lesson) {
        return reject({
          message: 'Không tìm thấy bài học',
          status: 'NOT_FOUND'
        });
      }

      // Nếu không có gì để update
      if (Object.keys(data).length === 0) {
        return reject({
          message: "Không có dữ liệu để cập nhật",
          status: "err",
        });
      }

      const chapterIdToCheck = data.course_id ?? lesson.course_id;
      const titleToCheck = data.title ?? lesson.title;

      if (chapterIdToCheck && titleToCheck) {
        const isCheckExist = await Lesson.findOne({
          where: {
            id: { [Op.ne]: id },
            title: titleToCheck,
            course_id: chapterIdToCheck
          }
        });
        if (isCheckExist) {
          return reject({
            message: 'Đã tồn tại bài học này trong khóa',
            status: 'err'
          });
        }
      }

      await lesson.update(data);


      resolve({
        status: 'OK',
        message: 'Cập nhật bài học thành công',
        data: lesson
      });
    } catch (error) {
      return reject({
        message: error.message,
        status: 'err'
      });
    }
  });
}

export const deleteLessonService = async (id) => {
  return new Promise(async (resolve, reject) => {
    try {
      const lesson = await Lesson.findByPk(id);
      if (!lesson) {
        return reject({
          message: 'Không tìm thấy bài học',
          status: 'NOT_FOUND'
        });
      }

      await lesson.destroy();
      resolve({
        status: 'OK',
        message: 'Xóa bài học thành công'
      });
    } catch (error) {
      return reject({
        message: error.message,
        status: 'err'
      });
    }
  });
}
