import sequelize from "../config/database.js";
import { QueryTypes } from "sequelize";

// Lấy thống kê tổng quan dashboard
export const getDashboardStatsService = async () => {
  try {
    const stats = await sequelize.query(
      `
      SELECT 
        (SELECT COUNT(*) FROM users) as total_users,
        (SELECT COUNT(*) FROM courses) as total_courses,
        (SELECT COUNT(*) FROM lessons) as total_lessons,
        (SELECT COUNT(*) FROM vocabulary_sets) as total_vocabulary_sets,
        (SELECT COUNT(*) FROM news) as total_news,
        (SELECT COUNT(*) FROM enrollments) as total_enrollments,
        (SELECT COUNT(*) FROM exercise_answers) as total_exercise_answers
      `,
      { type: QueryTypes.SELECT }
    );

    return { status: 'OK', data: stats[0] };
  } catch (error) {
    return { status: 'err', message: error.message };
  }
};

// Lấy bài tập được làm nhiều nhất
export const getPopularExercisesService = async (limit = 10) => {
  try {
    const exercises = await sequelize.query(
      `
      SELECT 
        e.id,
        e.title,
        e.type,
        l.title as lesson_title,
        c.title as course_title,
        COUNT(DISTINCT ea.user_id) as completion_count,
        ROUND(AVG(CASE WHEN ea.is_correct = true THEN 1 ELSE 0 END) * 100, 2) as average_score
      FROM exercises e
      LEFT JOIN exercise_questions eq ON e.id = eq.exercise_id
      LEFT JOIN exercise_answers ea ON eq.id = ea.question_id
      LEFT JOIN lessons l ON e.lesson_id = l.id
      LEFT JOIN courses c ON l.course_id = c.id
      GROUP BY e.id, e.title, e.type, l.title, c.title
      ORDER BY completion_count DESC
      LIMIT :limit
      `,
      {
        replacements: { limit },
        type: QueryTypes.SELECT
      }
    );

    return { status: 'OK', data: exercises };
  } catch (error) {
    return { status: 'err', message: error.message };
  }
};

// Lấy khóa học phổ biến nhất
export const getPopularCoursesService = async (limit = 10) => {
  try {
    const courses = await sequelize.query(
      `
      SELECT 
        c.id,
        c.title,
        c.description,
        c.level,
        COUNT(e.id) as enrollment_count
      FROM courses c
      LEFT JOIN enrollments e ON c.id = e.course_id
      GROUP BY c.id, c.title, c.description, c.level
      ORDER BY enrollment_count DESC
      LIMIT :limit
      `,
      {
        replacements: { limit },
        type: QueryTypes.SELECT
      }
    );

    return { status: 'OK', data: courses };
  } catch (error) {
    return { status: 'err', message: error.message };
  }
};



