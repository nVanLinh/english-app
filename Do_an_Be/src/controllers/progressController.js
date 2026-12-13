import { getProgressOverviewService, getAllProgressService } from "../services/progressService.js";


export const getProgressOverviewController = async (req, res) => {
  try {
    const userId = req.user?.id; // ưu tiên user từ token
    if (!userId) {
      return res.status(400).json({ status: 'err', message: 'Thiếu user_id' });
    }
    const courseId = req.query.course_id ? Number(req.query.course_id) : undefined;
    const response = await getProgressOverviewService(Number(userId), courseId);
    return res.json(response);
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Internal Server Error',
      status: 'err'
    });
  }
}

export const getAllProgressController = async (req, res) => {
  try {
    const page = req.query.page || 1;
    const limit = req.query.limit || 100;
    
    const response = await getAllProgressService(page, limit);
    
    if (response.status === "ERR") {
      return res.status(500).json(response);
    }
    
    return res.json(response);
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Internal Server Error',
      status: 'err'
    });
  }
}

