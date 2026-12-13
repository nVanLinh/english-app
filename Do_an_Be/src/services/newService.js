import { Op } from "sequelize";
import { News } from "../models/news.js";

export const getNewsService = async (query) => {
  return new Promise(async (resolve, reject) => {
    try {
      const where = {};

      if (query.title) {
        where.title = { [Op.iLike]: `%${query.title.trim()}%` };
      }

      const page = parseInt(query.page) || 1;
      const limit = parseInt(query.limit) || 10;
      const offset = (page - 1) * limit;

      const { rows, count } = await News.findAndCountAll({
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
}

export const getNewByIdService = async (id) => {
  return new Promise(async (resolve, reject) => {
    try {
      const news = await News.findByPk(id);
      if (news) {
        resolve({
          status: 'OK',
          data: news
        });
      } else {
        return reject({
          status: 'NOT_FOUND',
          message: 'Tin tức này không tồn tại'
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

// Service cho học viên - chỉ lấy tin tức đã xuất bản
export const getPublishedNewsService = async (query) => {
  return new Promise(async (resolve, reject) => {
    try {
      const where = {
        is_published: true  // Chỉ lấy tin tức đã xuất bản
      };

      if (query.title) {
        where.title = { [Op.iLike]: `%${query.title.trim()}%` };
      }

      const page = parseInt(query.page) || 1;
      const limit = parseInt(query.limit) || 10;
      const offset = (page - 1) * limit;

      const { rows, count } = await News.findAndCountAll({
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
}

export const getNewBySlugService = async (slug) => {
  return new Promise(async (resolve, reject) => {
    try {
      console.log("Searching for news with slug:", slug);
      
      // First try to find by slug (only published news)
      let news = await News.findOne({
        where: { 
          slug: slug,
          is_published: true  // Chỉ lấy tin tức đã xuất bản
        }
      });
      
      // If not found by slug, try to find by title (fallback)
      if (!news) {
        console.log("Not found by slug, trying to find by title...");
        // Convert slug back to title format for search
        const titleFromSlug = slug
          .replace(/-/g, ' ')
          .replace(/\b\w/g, l => l.toUpperCase());
        
        news = await News.findOne({
          where: { 
            title: {
              [Op.iLike]: `%${titleFromSlug}%`
            },
            is_published: true  // Chỉ lấy tin tức đã xuất bản
          }
        });
      }
      
      if (news) {
        console.log("Found news:", news.title);
        resolve({
          status: 'OK',
          data: news
        });
      } else {
        console.log("News not found");
        return reject({
          status: 'NOT_FOUND',
          message: 'Tin tức này không tồn tại'
        });
      }
    } catch (error) {
      console.error("Error in getNewBySlugService:", error);
      return reject({
        message: error.message,
        status: 'err'
      });
    }
  });
}

export const createNewService = async (data) => {
  return new Promise(async (resolve, reject) => {
    try {
      if (data.title) {
        const isCheckExist = await News.findOne({
          where: {
            title: data.title
          }
        });
        if (isCheckExist) {
          return reject({
            message: 'Đã tồn tại tin tức này',
            status: 'err'
          });
        }
      }
      const news = await News.create(data);
      resolve({
        status: 'OK',
        message: 'Tạo tin tức thành công',
        data: news
      });
    } catch (error) {
      return reject({
        message: error.message,
        status: 'err'
      });
    }
  });
}

export const updateNewService = async (id, data) => {
  return new Promise(async (resolve, reject) => {
    try {
      const news = await News.findByPk(id);
      if (!news) {
        return reject({
          message: 'Không tìm thấy tin tức này',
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

      const titleToCheck = data.title ?? lesson.title;

      if (titleToCheck) {
        const isCheckExist = await News.findOne({
          where: {
            id: { [Op.ne]: id },
            title: titleToCheck
          }
        });
        if (isCheckExist) {
          return reject({
            message: 'Đã tồn tại tin tức này',
            status: 'err'
          });
        }
      }

      await news.update(data);
      resolve({
        status: 'OK',
        message: 'Cập nhật tin tức thành công',
        data: news
      });
    } catch (error) {
      return reject({
        message: error.message,
        status: 'err'
      });
    }
  });
}

export const deleteNewService = async (id) => {
  return new Promise(async (resolve, reject) => {
    try {
      const news = await News.findByPk(id);
      if (!news) {
        return reject({
          message: 'Không tìm thấy tin tức này',
          status: 'NOT_FOUND'
        });
      }

      await news.destroy();
      resolve({
        status: 'OK',
        message: 'Xóa tin tức thành công'
      });
    } catch (error) {
      return reject({
        message: error.message,
        status: 'err'
      });
    }
  });
}
