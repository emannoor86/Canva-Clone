const router=require('express').Router();
const page=require('../controllers/pageController');
const user=require('../controllers/userController');
router.get(['/','/index.html'],page.home);
router.get(['/brands','/brands.html'],user.brands);
router.get(['/ai','/ai.html'],page.ai);
module.exports=router;
