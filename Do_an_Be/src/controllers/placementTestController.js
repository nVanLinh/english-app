import { 
  createPlacementTestService, 
  deletePlacementTestService, 
  getPlacementTestByIdService, 
  getPlacementTestsService, 
  updatePlacementTestService 
} from "../services/placementTestService.js";

export const getPlacementTestsController = async (req, res) => {
  try {
    const response = await getPlacementTestsService(req.body);
    return res.json(response);
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Internal Server Error',
      status: 'err'
    });
  }
}

export const getPlacementTestByIdController = async (req, res) => {
  try {
    const { id } = req.params;
    const response = await getPlacementTestByIdService(id);
    return res.json(response);
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Internal Server Error',
      status: 'err'
    });
  }
}

export const createPlacementTestController = async (req, res) => {
  try {
    const { title } = req.body;
    if (title) {
      const response = await createPlacementTestService(req.body);
      return res.json(response);
    } else {
      return res.status(400).json({
        status: 'err',
        message: "Tiêu đề là bắt buộc"
      });
    }
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Internal Server Error',
      status: 'err'
    });
  }
}

export const updatePlacementTestController = async (req, res) => {
  try {
    const { id } = req.params
    const data = req.body
    if (id) {
      const response = await updatePlacementTestService(id, data);
      if (response) {
        return res.json(response);
      } else {
        return res.status(500).json({
          status: 'err',
          message: 'Internal Server Error'
        })
      }
    }
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Internal Server Error',
      status: 'err'
    });
  }
}

export const deletePlacementTestController = async (req, res) => {
  try {
    const { id } = req.params;
    if (id) {
      const response = await deletePlacementTestService(id);
      if (response) {
        return res.json(response);
      } else {
        return res.status(500).json({
          status: 'err',
          message: 'Internal Server Error'
        });
      }
    }
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Internal Server Error',
      status: 'err'
    });
  }
}
