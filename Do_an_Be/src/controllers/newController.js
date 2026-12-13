import { createNewService, deleteNewService, getNewByIdService, getNewBySlugService, getNewsService, getPublishedNewsService, updateNewService } from "../services/newService.js";

export const getNewsController = async (req, res) => {
  try {
    const response = await getNewsService(req.body);
    return res.json(response);
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Internal Server Error',
      status: 'err'
    });
  }
}

export const getPublishedNewsController = async (req, res) => {
  try {
    const response = await getPublishedNewsService(req.body);
    return res.json(response);
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Internal Server Error',
      status: 'err'
    });
  }
}

export const getNewByIdController = async (req, res) => {
  try {
    const { id } = req.params;
    const response = await getNewByIdService(id);
    return res.json(response);
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Internal Server Error',
      status: 'err'
    });
  }
}

export const getNewBySlugController = async (req, res) => {
  try {
    const { slug } = req.params;
    const response = await getNewBySlugService(slug);
    return res.json(response);
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Internal Server Error',
      status: 'err'
    });
  }
}

export const createNewController = async (req, res) => {
  try {
    const { title } = req.body
    if ( title) {
      const response = await createNewService(req.body);
      return res.json(response);
    } else {
      return res.status(400).json({
        status: 'err',
        message: "Tham số là bắt buộc"
      });
    }
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Internal Server Error',
      status: 'err'
    });
  }
}

export const updateNewController = async (req, res) => {
  try {
    const { id } = req.params
    const data = req.body
    if (id) {
      const response = await updateNewService(id, data);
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

export const deleteNewController = async (req, res) => {
  try {
    const {id} = req.params;
    if(id){
      const response = await deleteNewService(id);
      if(response){
        return res.json(response);
      }else{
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
