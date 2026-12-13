import { Op, QueryTypes } from "sequelize";
import ExerciseAnswer from "../models/exerciseAnswers.js";
import sequelize from "../config/database.js";
import { updateProgressAfterExerciseService } from "./progressService.js";

export const getAllExerciseAnswersService = async (query) => {
  return new Promise(async (resolve, reject) => {
    try {
      const page = parseInt(query.page) || 1;
      const limit = parseInt(query.limit) || 10;
      const offset = (page - 1) * limit;

      // Xây dựng WHERE clause
      let whereClause = "WHERE 1=1";
      let replacements = { limit, offset };
      
      if (query.userId) {
        whereClause += ` AND ea.user_id = :user_id`;
        replacements.user_id = query.userId;
      }

      if (query.questionText) {
        whereClause += ` AND eq.question_text ILIKE :question_text`;
        replacements.question_text = `%${query.questionText}%`;
      }

      const rows = await sequelize.query(
        `
        SELECT 
          ea.*,
          u.fullname AS user_name,
          u.username AS user_username,
          eq.question_text,
          eq.type AS question_type,
          e.title AS exercise_title,
          e.skill AS exercise_skill
        FROM exercise_answers ea
        JOIN users u ON ea.user_id = u.id
        JOIN exercise_questions eq ON ea.question_id = eq.id
        JOIN exercises e ON eq.exercise_id = e.id
        ${whereClause}
        ORDER BY ea.submitted_at DESC
        LIMIT :limit OFFSET :offset
        `,
        {
          replacements,
          type: QueryTypes.SELECT,
        }
      );

      const countResult = await sequelize.query(
        `
        SELECT COUNT(*)::int AS count
        FROM exercise_answers ea
        JOIN users u ON ea.user_id = u.id
        JOIN exercise_questions eq ON ea.question_id = eq.id
        JOIN exercises e ON eq.exercise_id = e.id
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
        status: 'err'
      })
    }
  })
}

export const getExerciseAnswerByIdService = async (id) => {
  return new Promise(async (resolve, reject) => {
    try {
      const exerciseAnswers = await ExerciseAnswer.findByPk(id);
      if (exerciseAnswers) {
        resolve({
          status: 'OK',
          data: exerciseAnswers
        });
      } else {
        return reject({
          status: 'NOT_FOUND',
          message: 'Câu trả lời không tồn tại'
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

export const createExerciseAnswerService = async (data) => {
  return new Promise(async (resolve, reject) => {
    try {
      const payload = { ...data };
      if (payload.review_status === 'pending') {
        payload.is_correct = null;
      }
      const newAnswer = await ExerciseAnswer.create(payload);
      
      // Cập nhật progress sau khi tạo câu trả lời
      try {
        // Lấy lesson_id và course_id từ question_id
        const [lessonInfo] = await sequelize.query(
          `
          SELECT l.id as lesson_id, l.course_id
          FROM exercise_questions eq
          JOIN exercises e ON eq.exercise_id = e.id
          JOIN lessons l ON e.lesson_id = l.id
          WHERE eq.id = :question_id
          `,
          {
            replacements: { question_id: data.question_id },
            type: QueryTypes.SELECT
          }
        );

        if (lessonInfo) {
          await updateProgressAfterExerciseService(
            data.user_id,
            lessonInfo.lesson_id,
            lessonInfo.course_id
          );
        }
      } catch (progressError) {
        console.error("Error updating progress:", progressError);
        // Không reject nếu cập nhật progress thất bại, chỉ log lỗi
      }
      
      resolve({
        status: 'OK',
        message: 'Tạo câu trả lời thành công',
        data: newAnswer
      });
    } catch (error) {
      return reject({
        message: error.message,
        status: 'err'
      });
    }
  });
}

export const updateExerciseAnswerService = async (id, data) => {
  return new Promise(async (resolve, reject) => {
    try {
      const exerciseAnswers = await ExerciseAnswer.findByPk(id);
      if (!exerciseAnswers) {
        return reject({
          message: 'Không tìm thấy câu trả lời bài tập',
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

      const userIdToCheck = data.user_id ?? exerciseAnswers.user_id;
      const questionIdToCheck = data.question_id ?? exerciseAnswers.question_id;

      if (userIdToCheck && questionIdToCheck) {
        const isCheckExist = await ExerciseAnswer.findOne({
          where: {
            id: { [Op.ne]: id },
            question_id: questionIdToCheck,
            user_id: userIdToCheck
          }
        });
        if (isCheckExist) {
          return reject({
            message: 'Đã tồn tại câu trả lời này trong bài tập',
            status: 'err'
          });
        }
      }

      const updatePayload = { ...data };
      if (updatePayload.score !== undefined && updatePayload.score !== null) {
        const numericScore = Number(updatePayload.score);
        if (!Number.isNaN(numericScore)) {
          updatePayload.score = numericScore;
          updatePayload.is_correct = numericScore >= 6;
          updatePayload.review_status = 'reviewed';
        }
      }

      await exerciseAnswers.update(updatePayload);
      resolve({
        status: 'OK',
        message: 'Cập nhật câu trả lời thành công',
        data: exerciseAnswers
      });
    } catch (error) {
      return reject({
        message: error.message,
        status: 'err'
      });
    }
  });
}

export const deleteExerciseAnswerService = async (id) => {
  return new Promise(async (resolve, reject) => {
    try {
      const exerciseAnswers = await ExerciseAnswer.findByPk(id);
      if (!exerciseAnswers) {
        return reject({
          message: 'Không tìm thấy câu trả lời bài tập',
          status: 'NOT_FOUND'
        });
      }

      await exerciseAnswers.destroy();
      resolve({
        status: 'OK',
        message: 'Xóa câu trả lời bài tập thành công'
      });
    } catch (error) {
      return reject({
        message: error.message,
        status: 'err'
      });
    }
  });
}

// Lấy câu trả lời theo user và exercise
export const getExerciseAnswersByUserAndExerciseService = async (userId, exerciseId) => {
  return new Promise(async (resolve, reject) => {
    try {
      const answers = await sequelize.query(
        `
        SELECT 
          ea.*,
          eq.question_text,
          eq.correct_answer,
          eq.type,
          eq.options
        FROM exercise_answers ea
        JOIN exercise_questions eq ON ea.question_id = eq.id
        WHERE ea.user_id = :user_id AND eq.exercise_id = :exercise_id
        ORDER BY ea.submitted_at DESC
        `,
        {
          replacements: { user_id: userId, exercise_id: exerciseId },
          type: QueryTypes.SELECT,
        }
      );

      resolve({
        status: 'OK',
        data: answers
      });
    } catch (error) {
      return reject({
        message: error.message,
        status: 'err'
      });
    }
  });
}

// Xóa tất cả câu trả lời của user cho một exercise
export const deleteExerciseAnswersByUserAndExerciseService = async (userId, exerciseId) => {
  return new Promise(async (resolve, reject) => {
    try {
      const result = await sequelize.query(
        `
        DELETE FROM exercise_answers 
        WHERE user_id = :user_id 
        AND question_id IN (
          SELECT id FROM exercise_questions WHERE exercise_id = :exercise_id
        )
        `,
        {
          replacements: { user_id: userId, exercise_id: exerciseId },
          type: QueryTypes.DELETE,
        }
      );

      resolve({
        status: 'OK',
        message: 'Xóa tất cả câu trả lời thành công',
        data: { deletedCount: result[1] }
      });
    } catch (error) {
      return reject({
        message: error.message,
        status: 'err'
      });
    }
  });
}