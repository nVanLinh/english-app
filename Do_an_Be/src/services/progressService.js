import sequelize from "../config/database.js";
import { QueryTypes } from "sequelize";
import Progress from "../models/progress.js";
import { checkAndUpdateCourseCompletionService } from "./enrollmentService.js";

// Tổng quan tiến độ cho user, có thể lọc theo course_id
export const getProgressOverviewService = async (userId, courseId) => {
  // Lấy danh sách khoá học theo enrollments của user (hoặc 1 course cụ thể)
  const replacements = { user_id: userId, course_id: courseId || null };

  const courses = await sequelize.query(
    `
    SELECT c.id AS course_id, c.title AS course_title
    FROM enrollments e
    JOIN courses c ON c.id = e.course_id
    WHERE e.user_id = :user_id
      AND (:course_id IS NULL OR e.course_id = :course_id)
    `,
    { replacements, type: QueryTypes.SELECT }
  );

  if (courses.length === 0) {
    return {
      status: "OK",
      message: "Không có khoá học nào",
      data: [],
    };
  }

  // Tính toán số liệu cho từng khoá học
  const results = [];
  for (const c of courses) {
    const { course_id } = c;

    // Tổng số bài học
    const [{ total_lessons }] = await sequelize.query(
      `SELECT COUNT(l.id)::int AS total_lessons FROM lessons l WHERE l.course_id = :course_id`,
      { replacements: { course_id }, type: QueryTypes.SELECT }
    );

    // Số bài học đã học (đã làm bài tập của bài học đó)
    // Đếm số lesson_id đã hoàn thành trong bảng progress cho khoá học này
    const [{ completed_lessons }] = await sequelize.query(
      `
      SELECT COUNT(DISTINCT p.lesson_id)::int AS completed_lessons
      FROM progress p
      WHERE p.course_id = :course_id
        AND p.user_id = :user_id
      `,
      { replacements: { course_id, user_id: userId }, type: QueryTypes.SELECT }
    );

    // Tổng số bài tập
    const [{ total_exercises }] = await sequelize.query(
      `SELECT COUNT(e.id)::int AS total_exercises
       FROM exercises e 
       JOIN lessons l ON l.id = e.lesson_id
       WHERE l.course_id = :course_id`,
      { replacements: { course_id }, type: QueryTypes.SELECT }
    );

    // Số bài tập đã làm (có progress record)
    const [{ attempted_exercises }] = await sequelize.query(
      `
      SELECT COUNT(DISTINCT p.lesson_id)::int AS attempted_exercises
      FROM progress p
      WHERE p.user_id = :user_id 
        AND p.course_id = :course_id
      `,
      { replacements: { course_id, user_id: userId }, type: QueryTypes.SELECT }
    );

    const percent_complete = total_lessons > 0 ? Math.round((completed_lessons / total_lessons) * 100) : 0;

    // Lấy chi tiết progress của từng lesson
    const lessonProgress = await sequelize.query(
      `
      SELECT 
        l.id as lesson_id,
        l.title as lesson_title,
        CASE 
          WHEN EXISTS (
            SELECT 1 
            FROM exercises e 
            JOIN exercise_questions eq ON eq.exercise_id = e.id
            JOIN exercise_answers ea ON ea.question_id = eq.id
            WHERE e.lesson_id = l.id AND ea.user_id = :user_id
          ) THEN 100
          ELSE 0
        END as progress_percent,
        COALESCE(p.last_access, NOW()) as last_access
      FROM lessons l
      LEFT JOIN progress p ON l.id = p.lesson_id AND p.user_id = :user_id
      WHERE l.course_id = :course_id
      ORDER BY l.id
      `,
      { replacements: { course_id, user_id: userId }, type: QueryTypes.SELECT }
    );

    results.push({
      course_id,
      course_title: c.course_title,
      percent_complete,
      lessons: { completed: completed_lessons || 0, total: total_lessons || 0 },
      exercises: { attempted: attempted_exercises || 0, total: total_exercises || 0 },
      lesson_progress: lessonProgress
    });
  }

  return {
    status: "OK",
    message: "Lấy tổng quan tiến độ thành công",
    data: results,
  };
};

// Lấy tất cả progress records cho dashboard (admin)
export const getAllProgressService = async (page = 1, limit = 100) => {
  try {
    const offset = (page - 1) * limit;
    
    const { count, rows } = await Progress.findAndCountAll({
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['last_access', 'DESC']],
    });

    return {
      status: "OK",
      message: "Lấy danh sách progress thành công",
      data: rows,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(count / limit)
      }
    };
  } catch (error) {
    return {
      status: "ERR",
      message: error.message || "Lỗi khi lấy danh sách progress",
      data: []
    };
  }
};

// Cập nhật progress khi hoàn thành bài tập
export const updateProgressAfterExerciseService = async (userId, lessonId, courseId) => {
  try {
    // Tìm progress record hiện có
    let progress = await Progress.findOne({
      where: {
        user_id: userId,
        lesson_id: lessonId,
        course_id: courseId
      }
    });

    // Tính toán progress_percent dựa trên số câu hỏi đã trả lời đúng
    const [result] = await sequelize.query(
      `
      SELECT 
        COUNT(DISTINCT eq.id) as total_questions,
        COUNT(DISTINCT CASE WHEN ea.is_correct = true THEN eq.id END) as correct_answers
      FROM exercise_questions eq
      JOIN exercises e ON eq.exercise_id = e.id
      LEFT JOIN exercise_answers ea ON eq.id = ea.question_id AND ea.user_id = :user_id
      WHERE e.lesson_id = :lesson_id
      `,
      {
        replacements: { user_id: userId, lesson_id: lessonId },
        type: QueryTypes.SELECT
      }
    );

    const totalQuestions = parseInt(result.total_questions) || 0;
    const correctAnswers = parseInt(result.correct_answers) || 0;
      // Lesson hoàn thành = 100% khi làm đúng tất cả bài tập
    const progressPercent = totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 100;

    if (!progress) {
      // Tạo mới progress record
      progress = await Progress.create({
        user_id: userId,
        lesson_id: lessonId,
        course_id: courseId,
        progress_percent: progressPercent,
        last_access: new Date()
      });
    } else {
      // Cập nhật progress record hiện có
      await progress.update({
        progress_percent: progressPercent,
        last_access: new Date()
      });
    }

    // Cập nhật progress_percent trong bảng enrollments
    // progress_percent = (số bài học đã hoàn thành / tổng số bài học) * 100
    // Một bài học được coi là hoàn thành khi đã làm ít nhất 1 bài tập trong bài học đó
    await sequelize.query(
      `
      UPDATE enrollments 
      SET progress_percent = (
        SELECT 
          CASE 
            WHEN total_lessons > 0 THEN 
              ROUND((completed_lessons::DECIMAL / total_lessons::DECIMAL) * 100, 2)
            ELSE 0
          END
        FROM (
          SELECT 
            COUNT(DISTINCT l.id) as total_lessons,
            COUNT(DISTINCT CASE 
              WHEN EXISTS (
                SELECT 1 
                FROM exercises e 
                JOIN exercise_questions eq ON eq.exercise_id = e.id
                JOIN exercise_answers ea ON ea.question_id = eq.id
                WHERE e.lesson_id = l.id AND ea.user_id = :user_id
              ) THEN l.id 
            END) as completed_lessons
          FROM lessons l
          WHERE l.course_id = :course_id
        ) as lesson_stats
      )
      WHERE user_id = :user_id AND course_id = :course_id
      `,
      {
        replacements: { user_id: userId, course_id: courseId },
        type: QueryTypes.UPDATE
      }
    );

    // Kiểm tra xem đã hoàn thành tất cả bài tập trong khóa học chưa
    // Nếu đã hoàn thành, tính điểm trung bình và đánh giá
    try {
      await checkAndUpdateCourseCompletionService(userId, courseId);
    } catch (completionError) {
      console.error("Error checking course completion:", completionError);
      // Không throw error, chỉ log để không ảnh hưởng đến việc cập nhật progress
    }

    return {
      success: true,
      data: progress,
      message: "Cập nhật tiến độ thành công"
    };
  } catch (error) {
    console.error("Error updating progress after exercise:", error);
    return {
      success: false,
      message: error.message || "Lỗi khi cập nhật tiến độ"
    };
  }
};

