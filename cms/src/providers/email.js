const { SESv2Client, SendEmailCommand } = require('@aws-sdk/client-sesv2');

module.exports = {
  init(options, settings) {
    const client = new SESv2Client({ region: process.env.AWS_REGION || 'eu-central-1' });
    return {
      async send(message) {
        const list = (value) => Array.isArray(value) ? value : [value];
        await client.send(new SendEmailCommand({
          FromEmailAddress: message.from || settings.defaultFrom,
          Destination: { ToAddresses: list(message.to) },
          ReplyToAddresses: list(message.replyTo || settings.defaultReplyTo),
          Content: { Simple: {
            Subject: { Data: message.subject, Charset: 'UTF-8' },
            Body: {
              ...(message.text ? { Text: { Data: message.text, Charset: 'UTF-8' } } : {}),
              ...(message.html ? { Html: { Data: message.html, Charset: 'UTF-8' } } : {}),
            },
          } },
        }));
      },
    };
  },
};
