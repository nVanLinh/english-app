import { 
  createPlacementTestResultService, 
  getPlacementTestResultByUserIdService,
  getPlacementTestResultByIdService,
  getAllPlacementTestResultsService,
  reviewPlacementTestResultService,
} from "../services/placementTestResultService.js";

export const createPlacementTestResultController = async (req, res) => {
  try {
    const { user_id, placement_test_id, answers, time_taken } = req.body;
    
    if (!user_id || !placement_test_id || !answers || time_taken === undefined) {
      return res.status(400).json({
        status: 'err',
        message: "user_id, placement_test_id, answers và time_taken là bắt buộc"
      });
    }

    const response = await createPlacementTestResultService(req.body);
    return res.json(response);
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Internal Server Error',
      status: 'err'
    });
  }
}

export const getPlacementTestResultByUserIdController = async (req, res) => {
  try {
    const { user_id } = req.params;
    const response = await getPlacementTestResultByUserIdService(user_id);
    return res.json(response);
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Internal Server Error',
      status: 'err'
    });
  }
}

export const getPlacementTestResultByIdController = async (req, res) => {
  try {
    const { id } = req.params;
    const response = await getPlacementTestResultByIdService(id);
    return res.json(response);
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Internal Server Error',
      status: 'err'
    });
  }
}

export const getAllPlacementTestResultsController = async (req, res) => {
  try {
    const response = await getAllPlacementTestResultsService(req.body);
    return res.json(response);
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Internal Server Error',
      status: 'err'
    });
  }
}

export const reviewPlacementTestResultController = async (req, res) => {
  try {
    const { id } = req.params;
    const response = await reviewPlacementTestResultService(id, req.body);
    return res.json(response);
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Internal Server Error',
      status: 'err'
    });
  }
}
