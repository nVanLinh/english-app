import express from 'express';
import { loginController, registerController, logoutController, changePasswordController, forgotPasswordController, getUsersController, getUserByIdController, createUserController, updateUserController, deleteUserController } from '../controllers/userController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router()

router.post('/register', registerController);

router.post('/login', loginController);

router.post('/logout', logoutController);

router.post('/change-password', changePasswordController);

router.post('/forgot-password', forgotPasswordController);

router.post('/getAllUsers', getUsersController);

router.get('/:id/getDetailUser', getUserByIdController);

router.post('/createUser', createUserController);

router.put('/:id/updateUser', authMiddleware, updateUserController);

router.delete('/:id/deleteUser', authMiddleware, deleteUserController);

export default router;