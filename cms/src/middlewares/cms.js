module.exports = () => async (ctx, next) => {
  ctx.set('X-Robots-Tag', 'noindex, nofollow');
  if (ctx.path === '/') {
    ctx.redirect('/admin');
    return;
  }
  await next();
};
