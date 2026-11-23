module.exports = ({ env }) => ({
  'users-permissions': { config: { jwtSecret: env('JWT_SECRET') } },
  upload: { config: { sizeLimit: 20 * 1024 * 1024 } },
  email: {
    config: {
      provider: require.resolve('../src/providers/email'),
      settings: { defaultFrom: 'xHeal CMS <cms@xheal.ai>', defaultReplyTo: 'nikolay@xheal.ai' },
    },
  },
});
