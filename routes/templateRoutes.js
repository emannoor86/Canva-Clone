const router=require('express').Router();
const c=require('../controllers/templateController');
const d=require('../controllers/designController');
const {requireAuth}=require('../middleware/auth');
router.get(['/templates','/templates.html'],c.gallery);
router.get('/category/:category',c.category);
router.get('/template/:slug',c.detail);
router.post('/templates/:slug/use',requireAuth,d.useTemplate);
module.exports=router;
