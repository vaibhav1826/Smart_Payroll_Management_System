const express = require('express');
const ctrl = require('../controllers/authController');
const { verifyToken, requireRoles } = require('../middleware/authMiddleware');

const router = express.Router();
router.use(express.json());
router.use(express.urlencoded({ extended: true }));

router.post('/register', ctrl.register);
router.post('/login', ctrl.login);
router.post('/demo', ctrl.demoLogin);
router.post('/logout', ctrl.logout);
router.post('/refresh', verifyToken, ctrl.refresh);
router.get('/me', verifyToken, ctrl.me);
router.put('/profile', verifyToken, ctrl.updateProfile);
router.get('/users', verifyToken, requireRoles('admin', 'manager'), ctrl.listUsers);
router.put('/users/:id', verifyToken, requireRoles('admin'), ctrl.updateUser);

module.exports = router;
