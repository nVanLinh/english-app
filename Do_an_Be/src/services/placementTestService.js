import { Op, QueryTypes } from "sequelize";
import PlacementTest from "../models/placementTest.js";
import sequelize from "../config/database.js";

export const getPlacementTestsService = async (query) => {
  return new Promise(async (resolve, reject) => {
    try {
      const replacements = {};

      // --- Điều kiện where ---
      let whereClause = "WHERE 1=1";

      if (query.title) {
        whereClause += " AND pt.title ILIKE :title";
        replacements.title = `%${query.title.trim()}%`;
      }

      if (query.is_active !== undefined && query.is_active !== null) {
        whereClause += " AND pt.is_active = :is_active";
        replacements.is_active = query.is_active;
      }

      // --- Phân trang ---
      const page = parseInt(query.page) || 1;
      const limit = parseInt(query.limit) || 10;
      const offset = (page - 1) * limit;

      replacements.limit = limit;
      replacements.offset = offset;

      // --- Query lấy dữ liệu ---
      const placementTests = await sequelize.query(
        `
        SELECT pt.id, pt.title, pt.description, pt.total_questions, 
               pt.time_limit, pt.passing_score, pt.is_active, pt.video_url,
               pt.created_at, pt.updated_at
        FROM placement_tests pt
        ${whereClause}
        ORDER BY pt.updated_at DESC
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
        FROM placement_tests pt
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
          data: placementTests,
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

export const getPlacementTestByIdService = async (id) => {
  return new Promise(async (resolve, reject) => {
    try {
      const placementTest = await PlacementTest.findByPk(id);
      if (placementTest) {
        resolve({
          status: 'OK',
          data: placementTest
        });
      } else {
        return reject({
          status: 'NOT_FOUND',
          message: 'Bài test đầu vào không tồn tại'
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

export const createPlacementTestService = async (data) => {
  return new Promise(async (resolve, reject) => {
    try {
      if (data.title) {
        const isCheckExist = await PlacementTest.findOne({
          where: {
            title: data.title
          }
        });
        if (isCheckExist) {
          return reject({
            message: 'Đã tồn tại bài test đầu vào với tiêu đề này',
            status: 'err'
          });
        }
      }
      const newPlacementTest = await PlacementTest.create(data);
      resolve({
        status: 'OK',
        message: 'Tạo bài test đầu vào thành công',
        data: newPlacementTest
      });
    } catch (error) {
      return reject({
        message: error.message,
        status: 'err'
      });
    }
  });
}

export const updatePlacementTestService = async (id, data) => {
  return new Promise(async (resolve, reject) => {
    try {
      const placementTest = await PlacementTest.findByPk(id);
      if (!placementTest) {
        return reject({
          message: 'Không tìm thấy bài test đầu vào',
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

      const titleToCheck = data.title ?? placementTest.title;

      if (titleToCheck) {
        const isCheckExist = await PlacementTest.findOne({
          where: {
            id: { [Op.ne]: id },
            title: titleToCheck
          }
        });
        if (isCheckExist) {
          return reject({
            message: 'Đã tồn tại bài test đầu vào với tiêu đề này',
            status: 'err'
          });
        }
      }

      await placementTest.update(data);
      resolve({
        status: 'OK',
        message: 'Cập nhật bài test đầu vào thành công',
        data: placementTest
      });
    } catch (error) {
      return reject({
        message: error.message,
        status: 'err'
      });
    }
  });
}

export const deletePlacementTestService = async (id) => {
  return new Promise(async (resolve, reject) => {
    try {
      const placementTest = await PlacementTest.findByPk(id);
      if (!placementTest) {
        return reject({
          message: 'Không tìm thấy bài test đầu vào',
          status: 'NOT_FOUND'
        });
      }

      await placementTest.destroy();
      resolve({
        status: 'OK',
        message: 'Xóa bài test đầu vào thành công'
      });
    } catch (error) {
      return reject({
        message: error.message,
        status: 'err'
      });
    }
  });
}
