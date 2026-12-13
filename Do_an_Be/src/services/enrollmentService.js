import Enrollment from '../models/enrollments.js';
import User from '../models/user.js';
import sequelize from "../config/database.js";
import { QueryTypes } from "sequelize";

// Lấy tất cả enrollments với pagination
export const getAllEnrollmentsService = async (query = {}) => {
  try {
    const page = parseInt(query.page) || 1;
    const limit = parseInt(query.limit) || 10;
    const offset = (page - 1) * limit;

    // Tìm kiếm theo fullname hoặc username và khóa học (course)
    const studentSearch = query.student ? query.student.trim() : '';
    const courseSearch = query.course ? query.course.trim() : '';
    const statusSearch = query.status ? query.status.trim() : '';

    // Dùng mảng để xây WHERE động
    let whereClauses = [];
    let replacements = { limit, offset };

    if (studentSearch) {
      whereClauses.push(
        "(u.fullname LIKE :studentSearch OR u.username LIKE :studentSearch)"
      );
      replacements.studentSearch = `%${studentSearch}%`;
    }
    if (courseSearch) {
      whereClauses.push("c.title LIKE :courseSearch");
      replacements.courseSearch = `%${courseSearch}%`;
    }
    if (statusSearch) {
      whereClauses.push("e.status = :statusSearch");
      replacements.statusSearch = statusSearch;
    }

    let whereSql = "";
    if (whereClauses.length > 0) {
      whereSql = "WHERE " + whereClauses.join(" AND ");
    }

    // Query for enrollments
    const enrollmentsRaw = await sequelize.query(
      `
      SELECT 
        e.*,
        u.fullname as user_fullname,
        u.username as user_username,
        u.email as user_email,
        u.level as user_level,
        u.role as user_role,
        c.title as course_title,
        c.level as course_level
      FROM enrollments e
      LEFT JOIN users u ON e.user_id = u.id
      LEFT JOIN courses c ON e.course_id = c.id
      ${whereSql}
      ORDER BY e.enrolled_at DESC
      LIMIT :limit OFFSET :offset
      `,
      {
        replacements,
        type: QueryTypes.SELECT
      }
    );

    // Query for count (pagination)
    const countResult = await sequelize.query(
      `
      SELECT COUNT(*) as count
      FROM enrollments e
      LEFT JOIN users u ON e.user_id = u.id
      LEFT JOIN courses c ON e.course_id = c.id
      ${whereSql}
      `,
      {
        replacements,
        type: QueryTypes.SELECT
      }
    );
    const count = countResult[0]?.count ? parseInt(countResult[0].count) : 0;

    return {
      status: "OK",
      data: {
        data: enrollmentsRaw,
        pagination: {
          total: count,
          page,
          limit,
          totalPages: Math.ceil(count / limit),
        },
      }
    };
  } catch (error) {
    return { status: 'err', message: error.message };
  }
};

// Lấy tất cả enrollments (legacy)
export const getEnrollmentsService = async (query = {}) => {
  try {
    const enrollments = await Enrollment.findAll({ where: query });
    return { status: 'OK', data: enrollments };
  } catch (error) {
    return { status: 'err', message: error.message };
  }
};

// Lấy chi tiết enrollment theo id
export const getEnrollmentByIdService = async (id) => {
  try {
    const enrollment = await Enrollment.findByPk(id);
    if (!enrollment)
      return {
        status: 'NOT_FOUND',
        message: 'Không tìm thấy enrollment'
      };
    return {
      status: 'OK',
      data: enrollment
    };
  } catch (error) {
    return {
      status: 'err',
      message: error.message
    };
  }
};

// Tạo mới enrollment
export const createEnrollmentService = async (data) => {
  try {
    const enrollment = await Enrollment.create(data);
    return {
      status: 'OK',
      data: enrollment
    };
  } catch (error) {
    return {
      status: 'err',
      message: error.message
    };
  }
};

// Cập nhật enrollment
export const updateEnrollmentService = async (id, data) => {
  try {
    const enrollment = await Enrollment.findByPk(id);
    if (!enrollment)
      return {
        status: 'NOT_FOUND',
        message: 'Không tìm thấy enrollment'
      };
    await enrollment.update(data);
    return {
      status: 'OK',
      data: enrollment
    };
  } catch (error) {
    return {
      status: 'err',
      message: error.message
    };
  }
};

// Xóa enrollment
export const deleteEnrollmentService = async (id) => {
  try {
    const enrollment = await Enrollment.findByPk(id);
    if (!enrollment)
      return {
        status: 'NOT_FOUND',
        message: 'Không tìm thấy enrollment'
      };
    await enrollment.destroy();
    return {
      status: 'OK',
      message: 'Xóa thành công'
    };
  } catch (error) {
    return {
      status: 'err',
      message: error.message
    };
  }
};

// Check enrollment status
export const checkEnrollmentStatusService = async (user_id, course_id) => {
  try {
    const enrollment = await Enrollment.findOne({ where: { user_id, course_id } });
    return {
      status: 'OK',
      enrolled: !!enrollment
    };
  } catch (error) {
    return {
      status: 'err',
      message: error.message
    };
  }
};

// Lấy danh sách khoá học đã đăng ký của user hiện tại
export const getMyCoursesService = async (userId) => {
  try {
    const courses = await sequelize.query(
      `
      SELECT 
        c.id,
        c.title,
        c.description,
        c.thumbnail_url AS thumbnail_url,
        c.level,
        c.total_lessons,
        e.status AS enrollment_status,
        e.progress_percent,
        e.average_score,
        e.evaluation,
        e.completed_at
      FROM enrollments e
      JOIN courses c ON c.id = e.course_id
      WHERE e.user_id = :user_id
      ORDER BY e.enrolled_at DESC
      `,
      {
        replacements: { user_id: userId },
        type: QueryTypes.SELECT,
      }
    );

    return { status: 'OK', data: courses };
  } catch (error) {
    return { status: 'err', message: error.message };
  }
};

// Lấy thông tin đánh giá khóa học của user
export const getCourseEvaluationService = async (userId, courseId) => {
  try {
    const enrollment = await Enrollment.findOne({
      where: {
        user_id: userId,
        course_id: courseId
      }
    });

    if (!enrollment) {
      return {
        status: 'NOT_FOUND',
        message: 'Không tìm thấy đăng ký khóa học'
      };
    }

    // Kiểm tra xem có thông tin level upgrade trong evaluation không
    // (thông tin level upgrade được thêm vào evaluation khi hoàn thành khóa học)
    let levelUpgradeInfo = null;
    if (enrollment.status === 'completed' && enrollment.evaluation) {
      // Kiểm tra xem evaluation có chứa thông báo level upgrade không
      const levelUpgradePattern = /🎉\s*(Chúc mừng! Bạn đã được nâng cấp lên level .+!)/;
      const match = enrollment.evaluation.match(levelUpgradePattern);
      if (match) {
        // Xác định level mới từ message
        let newLevel = null;
        let oldLevel = null;
        if (enrollment.evaluation.includes('A2')) {
          newLevel = 'a2';
          oldLevel = 'a1';
        } else if (enrollment.evaluation.includes('B1') || enrollment.evaluation.includes('Trung cấp')) {
          newLevel = 'b1';
          oldLevel = 'a2';
        } else if (enrollment.evaluation.includes('B2') || enrollment.evaluation.includes('Nâng cao')) {
          newLevel = 'b2';
          oldLevel = 'b1';
        }
        
        if (newLevel && oldLevel) {
          levelUpgradeInfo = {
            message: match[1],
            oldLevel: oldLevel,
            newLevel: newLevel
          };
        }
      }
    }

    return {
      status: 'OK',
      data: {
        average_score: enrollment.average_score,
        evaluation: enrollment.evaluation,
        completed_at: enrollment.completed_at,
        status: enrollment.status,
        progress_percent: enrollment.progress_percent,
        level_upgrade: levelUpgradeInfo
      }
    };
  } catch (error) {
    return {
      status: 'err',
      message: error.message
    };
  }
};

// Lấy số lượng học viên đăng ký theo khóa học
export const getEnrollmentCountByCourseService = async (courseId) => {
  try {
    const count = await Enrollment.count({
      where: { course_id: courseId }
    });

    return { 
      status: 'OK', 
      data: { count } 
    };
  } catch (error) {
    return { 
      status: 'err', 
      message: error.message 
    };
  }
};

// Kiểm tra và cập nhật đánh giá khi hoàn thành khóa học
export const checkAndUpdateCourseCompletionService = async (userId, courseId) => {
  try {
    // Lấy tổng số bài tập trong khóa học
    const [{ total_exercises }] = await sequelize.query(
      `SELECT COUNT(DISTINCT e.id)::int AS total_exercises
       FROM exercises e 
       JOIN lessons l ON l.id = e.lesson_id
       WHERE l.course_id = :course_id`,
      { replacements: { course_id: courseId }, type: QueryTypes.SELECT }
    );

    if (!total_exercises || total_exercises === 0) {
      return {
        success: false,
        message: "Khóa học không có bài tập nào"
      };
    }

    // Kiểm tra xem đã làm hết tất cả bài tập chưa
    // Một bài tập được coi là đã hoàn thành khi có ít nhất 1 câu trả lời cho tất cả câu hỏi trong bài tập đó
    const completedExercises = await sequelize.query(
      `
      SELECT DISTINCT e.id as exercise_id
      FROM exercises e
      JOIN lessons l ON l.id = e.lesson_id
      WHERE l.course_id = :course_id
        AND (
          SELECT COUNT(DISTINCT eq.id)
          FROM exercise_questions eq
          WHERE eq.exercise_id = e.id
        ) = (
          SELECT COUNT(DISTINCT ea.question_id)
          FROM exercise_answers ea
          JOIN exercise_questions eq ON eq.id = ea.question_id
          WHERE eq.exercise_id = e.id AND ea.user_id = :user_id
        )
      `,
      {
        replacements: { user_id: userId, course_id: courseId },
        type: QueryTypes.SELECT
      }
    );

    const completedCount = completedExercises.length || 0;

    // Nếu chưa hoàn thành tất cả bài tập, không làm gì
    if (completedCount < total_exercises) {
      return {
        success: false,
        message: "Chưa hoàn thành tất cả bài tập",
        completed: completedCount,
        total: total_exercises
      };
    }

    // Tính điểm trung bình của tất cả bài tập trong khóa học
    // Điểm của mỗi bài tập = (số câu đúng / tổng số câu) * 100
    const exerciseScores = await sequelize.query(
      `
      SELECT 
        e.id as exercise_id,
        COUNT(DISTINCT eq.id) as total_questions,
        COUNT(DISTINCT CASE WHEN ea.is_correct = true THEN eq.id END) as correct_answers
      FROM exercises e
      JOIN lessons l ON l.id = e.lesson_id
      JOIN exercise_questions eq ON eq.exercise_id = e.id
      LEFT JOIN exercise_answers ea ON eq.id = ea.question_id AND ea.user_id = :user_id
      WHERE l.course_id = :course_id
      GROUP BY e.id
      `,
      {
        replacements: { user_id: userId, course_id: courseId },
        type: QueryTypes.SELECT
      }
    );

    // Tính điểm trung bình
    let totalScore = 0;
    let exerciseCount = 0;
    
    exerciseScores.forEach(exercise => {
      const totalQuestions = parseInt(exercise.total_questions) || 0;
      const correctAnswers = parseInt(exercise.correct_answers) || 0;
      if (totalQuestions > 0) {
        const exerciseScore = (correctAnswers / totalQuestions) * 100;
        totalScore += exerciseScore;
        exerciseCount++;
      }
    });

    const averageScore = exerciseCount > 0 ? Math.round((totalScore / exerciseCount) * 100) / 100 : 0;

    // Tạo đánh giá dựa trên điểm trung bình
    let evaluation = "";
    if (averageScore >= 90) {
      evaluation = "Xuất sắc! Bạn đã hoàn thành khóa học với kết quả rất tốt. Hãy tiếp tục phát huy!";
    } else if (averageScore >= 80) {
      evaluation = "Tốt! Bạn đã nắm vững kiến thức trong khóa học. Hãy tiếp tục luyện tập để cải thiện hơn nữa!";
    } else if (averageScore >= 70) {
      evaluation = "Khá! Bạn đã hoàn thành khóa học. Hãy xem lại các phần chưa nắm vững để cải thiện điểm số!";
    } else if (averageScore >= 60) {
      evaluation = "Đạt! Bạn đã hoàn thành khóa học. Hãy dành thêm thời gian để ôn tập và cải thiện kết quả!";
    } else {
      evaluation = "Cần cải thiện! Bạn đã hoàn thành khóa học nhưng cần ôn tập lại nhiều hơn để nắm vững kiến thức!";
    }

    // Cập nhật enrollment
    const enrollment = await Enrollment.findOne({
      where: {
        user_id: userId,
        course_id: courseId
      }
    });

    // Kiểm tra và cập nhật level của user sau khi hoàn thành khóa học
    let levelUpgradeInfo = null;
    try {
      const levelUpgradeResult = await checkAndUpdateUserLevelService(userId);
      if (levelUpgradeResult.success) {
        levelUpgradeInfo = {
          message: levelUpgradeResult.message,
          oldLevel: levelUpgradeResult.oldLevel,
          newLevel: levelUpgradeResult.newLevel
        };
      }
    } catch (levelError) {
      console.error("Error updating user level:", levelError);
      // Không throw error, chỉ log để không ảnh hưởng đến việc cập nhật enrollment
    }

    if (enrollment) {
      // Lưu thông tin level upgrade vào evaluation field dưới dạng JSON nếu có
      let finalEvaluation = evaluation;
      if (levelUpgradeInfo) {
        // Thêm thông tin level upgrade vào evaluation
        finalEvaluation = evaluation + (evaluation ? '\n\n' : '') + 
          `🎉 ${levelUpgradeInfo.message}`;
      }
      
      await enrollment.update({
        average_score: averageScore,
        evaluation: finalEvaluation,
        completed_at: new Date(),
        status: 'completed',
        progress_percent: 100.00 // Khi hoàn thành khóa học, progress_percent = 100%
      });
    }

    return {
      success: true,
      message: "Đã cập nhật đánh giá khóa học",
      data: {
        average_score: averageScore,
        evaluation: evaluation,
        completed_at: new Date(),
        completed_exercises: completedCount,
        total_exercises: total_exercises,
        level_upgrade: levelUpgradeInfo
      }
    };
  } catch (error) {
    console.error("Error checking course completion:", error);
    return {
      success: false,
      message: error.message || "Lỗi khi kiểm tra hoàn thành khóa học"
    };
  }
};

// Kiểm tra và cập nhật level của user dựa trên các khóa học đã hoàn thành
// Level của user sẽ tăng dựa trên số lượng khóa học đã hoàn thành và điểm trung bình
export const checkAndUpdateUserLevelService = async (userId) => {
  try {
    const user = await User.findByPk(userId);
    if (!user) {
      return {
        success: false,
        message: "Không tìm thấy user"
      };
    }

    const currentLevel = (user.level || 'a1').toLowerCase();

    // Xác định điều kiện lọc level khóa học dựa trên level hiện tại của user
    let levelFilter = '';
    let replacements = { user_id: userId };
    let needCourseJoin = false;

    if (currentLevel === 'a2') {
      levelFilter = 'AND c.level = :course_level';
      replacements.course_level = 'a2';
      needCourseJoin = true;
    } else if (currentLevel === 'b1') {
      levelFilter = 'AND c.level = :course_level';
      replacements.course_level = 'b1';
      needCourseJoin = true;
    }

    // Lấy thông tin các khóa học đã hoàn thành của user
    const completedCourses = await sequelize.query(
      `
      SELECT 
        e.average_score
      FROM enrollments e
      ${needCourseJoin ? 'INNER JOIN courses c ON e.course_id = c.id' : ''}
      WHERE e.user_id = :user_id 
        AND e.status = 'completed'
        AND e.average_score IS NOT NULL
        ${levelFilter}
      ORDER BY e.completed_at DESC
      `,
      {
        replacements: replacements,
        type: QueryTypes.SELECT
      }
    );

    if (completedCourses.length === 0) {
      return {
        success: false,
        message: needCourseJoin
          ? `Chưa có khóa học trình độ ${currentLevel.toUpperCase()} nào được hoàn thành`
          : "Chưa có khóa học nào được hoàn thành"
      };
    }

    // Tính điểm trung bình của các khóa học đã hoàn thành
    const totalScore = completedCourses.reduce((sum, c) => sum + parseFloat(c.average_score || 0), 0);
    const averageScore = totalScore / completedCourses.length;
    const completedCount = completedCourses.length;

    let newLevel = currentLevel;
    let levelUpMessage = "";

    // Logic tăng level CEFR: a1 -> a2 -> b1 -> b2
    if (currentLevel === 'a1') {
      if (completedCount >= 2 && averageScore >= 70) {
        newLevel = 'a2';
        levelUpMessage = "Chúc mừng! Bạn đã được nâng cấp lên trình độ A2!";
      }
    } else if (currentLevel === 'a2') {
      if (completedCount >= 2 && averageScore >= 70) {
        newLevel = 'b1';
        levelUpMessage = "Chúc mừng! Bạn đã được nâng cấp lên trình độ B1!";
      }
    } else if (currentLevel === 'b1') {
      if (completedCount >= 3 && averageScore >= 75) {
        newLevel = 'b2';
        levelUpMessage = "Chúc mừng! Bạn đã được nâng cấp lên trình độ B2!";
      }
    }

    // Nếu level thay đổi, cập nhật
    if (newLevel !== currentLevel) {
      await user.update({ level: newLevel });
      return {
        success: true,
        message: levelUpMessage,
        oldLevel: currentLevel,
        newLevel: newLevel,
        completedCourses: completedCount,
        averageScore: Math.round(averageScore * 100) / 100
      };
    }

    // Trả về thông tin về tiến độ hiện tại
    const requirements = currentLevel === 'b1'
      ? { requiredCourses: 3, requiredScore: 75 }
      : { requiredCourses: 2, requiredScore: 70 };

    return {
      success: false,
      message: "Chưa đủ điều kiện để tăng level",
      currentLevel: currentLevel,
      completedCourses: completedCount,
      averageScore: Math.round(averageScore * 100) / 100,
      requirements: requirements,
      progress: {
        coursesProgress: `${completedCount}/${requirements.requiredCourses}`,
        scoreProgress: `${Math.round(averageScore * 100) / 100}/${requirements.requiredScore}`,
        canLevelUp: completedCount >= requirements.requiredCourses && averageScore >= requirements.requiredScore
      }
    };
  } catch (error) {
    console.error("Error checking user level:", error);
    return {
      success: false,
      message: error.message || "Lỗi khi kiểm tra level"
    };
  }
};