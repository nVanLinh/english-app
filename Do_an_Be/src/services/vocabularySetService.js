import { Op } from "sequelize";
import { VocabularySet } from "../models/vocabularySet.js";

export const getVocabularySetsService = async (query) => {
  return new Promise(async (resolve, reject) => {
    try {
      const where = {};

      if (query.title) {
        where.title = { [Op.iLike]: `%${query.title.trim()}%` };
      }

      const page = parseInt(query.page) || 1;
      const limit = parseInt(query.limit) || 10;
      const offset = (page - 1) * limit;

      const { rows, count } = await VocabularySet.findAndCountAll({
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
        },
      });
    } catch (error) {
      return reject({
        message: error.message,
        status: 'err'
      })
    }
  })
};

export const getVocabularySetByIdService = async (id) => {
  return new Promise(async (resolve, reject) => {
    try {
      const set = await VocabularySet.findByPk(id);
      if (!set) {
        return reject({
          status: "NOT_FOUND",
          message: "Không tìm thấy bộ từ vựng",
        });
      }
      resolve({
        status: "OK",
        message: "Lấy bộ từ vựng thành công",
        data: set,
      });
    } catch (error) {
      return reject({ status: "err", message: error.message });
    }
  });
};

export const createVocabularySetService = async (data) => {
  return new Promise(async (resolve, reject) => {
    try {
      if (!data.title) {
        return reject({ status: "err", message: "Thiếu tiêu đề bộ từ vựng" });
      }

      // check trùng tên
      const exist = await VocabularySet.findOne({
        where: { title: data.title },
      });
      if (exist) {
        return reject({ status: "err", message: "Bộ từ vựng này đã tồn tại" });
      }

      const set = await VocabularySet.create(data);
      resolve({
        status: "OK",
        message: "Tạo bộ từ vựng thành công",
        data: set,
      });
    } catch (error) {
      return reject({ status: "err", message: error.message });
    }
  });
};

export const updateVocabularySetService = async (id, data) => {
  return new Promise(async (resolve, reject) => {
    try {
      const set = await VocabularySet.findByPk(id);
      if (!set) {
        return reject({ status: "NOT_FOUND", message: "Không tìm thấy bộ từ vựng" });
      }

      // check trùng tên khi update
      if (data.title) {
        const exist = await VocabularySet.findOne({
          where: {
            id: { [Op.ne]: id },
            title: data.title,
          },
        });
        if (exist) {
          return reject({ status: "err", message: "Bộ từ vựng này đã tồn tại" });
        }
      }

      await set.update(data);
      resolve({
        status: "OK",
        message: "Cập nhật bộ từ vựng thành công",
        data: set,
      });
    } catch (error) {
      return reject({ status: "err", message: error.message });
    }
  });
};

export const deleteVocabularySetService = async (id) => {
  return new Promise(async (resolve, reject) => {
    try {
      const set = await VocabularySet.findByPk(id);
      if (!set) {
        return reject({ status: "NOT_FOUND", message: "Không tìm thấy bộ từ vựng" });
      }

      await set.destroy();
      resolve({ status: "OK", message: "Xóa bộ từ vựng thành công" });
    } catch (error) {
      return reject({ status: "err", message: error.message });
    }
  });
};