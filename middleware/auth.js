const { newToken, safeNext, fail } = require('../utils/helpers');
// All POST forms include a session-specific synchronizer token.
function csrf(req,res,next) {
  if (!req.session.csrf) req.session.csrf = newToken();
  if (req.method !== 'GET' && req.method !== 'HEAD' && req.body?._csrf !== req.session.csrf) {
    return next(Object.assign(new Error('Invalid or expired form. Reload the page and try again.'), {status:403}));
  }
  next();
}
function requireAuth(req,res,next) {
  if (req.session.user) return next();
  if (req.method === 'GET') return res.redirect('/login.html?next=' + encodeURIComponent(safeNext(req.originalUrl)));
  return next(Object.assign(new Error('Please log in before submitting this form.'), {status:401}));
}
module.exports = {csrf,requireAuth};
