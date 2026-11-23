module.exports = {
  async bootstrap({ strapi }) {
    // Create the owner before accepting public traffic. Never reset an existing account.
    const count = await strapi.db.query('admin::user').count();
    if (count === 0 && process.env.OWNER_EMAIL && process.env.OWNER_PASSWORD) {
      const role = await strapi.db.query('admin::role').findOne({ where: { code: 'strapi-super-admin' } });
      await strapi.admin.services.user.create({
        email: process.env.OWNER_EMAIL,
        firstname: 'Nikolay',
        lastname: 'xHeal',
        password: process.env.OWNER_PASSWORD,
        isActive: true,
        roles: [role.id],
      });
      strapi.log.info('CMS owner account initialized.');
    }
  },
};
