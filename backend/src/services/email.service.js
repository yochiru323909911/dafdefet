
import { transporter, mailFrom } from "../config/mailConfig.js";

export const sendEmail = async ({ to, subject, text, html }) => {
  const mailOptions = {
    from: mailFrom,
    to,
    subject,
    text,
    html
  };

  const info = await transporter.sendMail(mailOptions);

  return info;
};
