module.exports = ({ env }) => ({
  host: '0.0.0.0',
  port: 1337,
  url: env('PUBLIC_URL', 'https://cms.xheal.ai'),
  app: { keys: env.array('APP_KEYS') },
  proxy: { koa: true, maxIpsCount: 1 },
  dirs: { public: env('PUBLIC_DIR', './public') },
  transfer: { remote: { enabled: false } },
  cron: {
    enabled: Boolean(env('BACKUP_BUCKET')),
    tasks: {
      backup: {
        task: async ({ strapi }) => {
          await require('../scripts/backup').backup().catch((error) => {
            strapi.log.error(`CMS backup failed: ${error.message}`);
            throw error;
          });
        },
        options: { rule: '0 0 3 * * *', tz: 'UTC' },
      },
    },
  },
});
