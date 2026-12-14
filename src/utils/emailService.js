const { SESv2Client, SendEmailCommand } = require("@aws-sdk/client-sesv2");

const sesClient = new SESv2Client({
  region: "ap-south-1",
});

const sendEmail = async ({ to, subject, text, html }) => {
  const fromEmail = process.env.SES_FROM_EMAIL;

  if (!fromEmail) {
    throw new Error("SES_FROM_EMAIL environment variable is missing");
  }

  const command = new SendEmailCommand({
    FromEmailAddress: fromEmail,

    Destination: {
      ToAddresses: [to],
    },

    Content: {
      Simple: {
        Subject: {
          Data: subject,
          Charset: "UTF-8",
        },
        Body: {
          Text: {
            Data: text,
            Charset: "UTF-8",
          },
          ...(html && {
            Html: {
              Data: html,
              Charset: "UTF-8",
            },
          }),
        },
      },
    },
  });

  const response = await sesClient.send(command);

  console.log("Email sent successfully:", response.MessageId);

  return response;
};

module.exports = { sendEmail };
