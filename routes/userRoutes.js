const router=require('express').Router();
const c=require('../controllers/userController');
const {requireAuth}=require('../middleware/auth');
router.get(['/profile','/profile.html'],requireAuth,c.profile);
router.post('/profile',requireAuth,c.update);
router.post('/brand',requireAuth,c.saveBrand);
module.exports=router;
