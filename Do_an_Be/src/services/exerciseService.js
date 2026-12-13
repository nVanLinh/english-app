import { Op, QueryTypes } from "sequelize";
import Exercise from "../models/excercises.js";
import sequelize from "../config/database.js";

export const getExercisesService = async (query) => {
  return new Promise(async (resolve, reject) => {
    try {
      const replacements = {};

      // --- Điều kiện where ---
      let whereClause = "WHERE 1=1";

      if (query.title) {
        whereClause += " AND e.title ILIKE :title";
        replacements.title = `%${query.title.trim()}%`;
      }

      if (query.lesson_id) {
        whereClause += " AND e.lesson_id = :lesson_id";
        replacements.lesson_id = query.lesson_id;
      }

      if (query.type) {
        whereClause += " AND e.type = :type";
        replacements.type = query.type;
      }

      if (query.skill) {
        whereClause += " AND e.skill = :skill";
        replacements.skill = query.skill;
      }

      // --- Phân trang ---
      const page = parseInt(query.page) || 1;
      const limit = parseInt(query.limit) || 10;
      const offset = (page - 1) * limit;

      replacements.limit = limit;
      replacements.offset = offset;

      // --- Query lấy dữ liệu (INNER JOIN với lessons) ---
      const exercises = await sequelize.query(
        `
        SELECT e.id, e.title, e.type, e.skill, e.video_url, e.lesson_id, l.title AS lesson_title
        FROM exercises e
        INNER JOIN lessons l ON e.lesson_id = l.id
        ${whereClause}
        ORDER BY e.updated_at DESC
        LIMIT :limit OFFSET :offset
        `,
        {
          replacements,
          type: QueryTypes.SELECT,
        }
      );

      // --- Query đếm tổng ---
      const countResult = await sequelize.query(
        `
        SELECT COUNT(*) AS count
        FROM exercises e
        INNER JOIN lessons l ON e.lesson_id = l.id
        ${whereClause}
        `,
        {
          replacements,
          type: QueryTypes.SELECT,
        }
      );

      const count = parseInt(countResult[0]?.count || 0, 10);

      resolve({
        status: "OK",
        data: {
          data: exercises,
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

export const getExerciseByIdService = async (id) => {
  return new Promise(async (resolve, reject) => {
    try {
      const exercise = await Exercise.findByPk(id);
      if (exercise) {
        resolve({
          status: 'OK',
          data: exercise
        });
      } else {
        return reject({
          status: 'NOT_FOUND',
          message: 'Bài tập không tồn tại'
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

export const getExercisesByLessonIdService = async (lesson_id) => {
  return new Promise(async (resolve, reject) => {
    try {
      const exercises = await Exercise.findAll({ where: { lesson_id } });
      resolve({
        status: 'OK',
        data: exercises
      });
    } catch (error) {
      return reject({
        message: error.message,
        status: 'err'
      });
    }
  });
}

export const createExerciseService = async (data) => {
  return new Promise(async (resolve, reject) => {
    try {
      if (data.lesson_id && data.title) {
        const isCheckExist = await Exercise.findOne({
          where: {
            title: data.title,
            lesson_id: data.lesson_id
          }
        });
        if (isCheckExist) {
          return reject({
            message: 'Đã tồn tại bài tập này trong bài học',
            status: 'err'
          });
        }
      }
      const newExercise = await Exercise.create(data);
      resolve({
        status: 'OK',
        message: 'Tạo bài tập thành công',
        data: newExercise
      });
    } catch (error) {
      return reject({
        message: error.message,
        status: 'err'
      });
    }
  });
}

export const updateExerciseService = async (id, data) => {
  return new Promise(async (resolve, reject) => {
    try {
      const exercise = await Exercise.findByPk(id);
      if (!exercise) {
        return reject({
          message: 'Không tìm thấy bài tập',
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

      const lessonIdToCheck = data.lesson_id ?? exercise.lesson_id;
      const titleToCheck = data.title ?? exercise.title;

      if (lessonIdToCheck && titleToCheck) {
        const isCheckExist = await Exercise.findOne({
          where: {
            id: { [Op.ne]: id },
            title: titleToCheck,
            lesson_id: lessonIdToCheck
          }
        });
        if (isCheckExist) {
          return reject({
            message: 'Đã tồn tại bài tập này trong bài học',
            status: 'err'
          });
        }
      }

      await exercise.update(data);
      resolve({
        status: 'OK',
        message: 'Cập nhật bài tập thành công',
        data: exercise
      });
    } catch (error) {
      return reject({
        message: error.message,
        status: 'err'
      });
    }
  });
}

export const deleteExerciseService = async (id) => {
  return new Promise(async (resolve, reject) => {
    try {
      const exercise = await Exercise.findByPk(id);
      if (!exercise) {
        return reject({
          message: 'Không tìm thấy bài tập',
          status: 'NOT_FOUND'
        });
      }

      await exercise.destroy();
      resolve({
        status: 'OK',
        message: 'Xóa bài tập thành công'
      });
    } catch (error) {
      return reject({
        message: error.message,
        status: 'err'
      });
    }
  });
}