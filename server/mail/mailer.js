import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

// 通用 SMTP 邮件客户端（不绑定任何第三方邮件服务品牌）
let transporter = null;

function getTransporter() {
  if (transporter) return transporter;
  if (!process.env.SMTP_HOST) {
    console.warn("SMTP_HOST 未配置，邮件发送已跳过（开发模式可忽略）");
    return null;
  }
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: process.env.SMTP_USER
      ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
      : undefined,
  });
  return transporter;
}

export const sender = {
  name: process.env.APP_NAME || "HeiQiaoBa EMS",
  address: process.env.SMTP_FROM || "noreply@example.com",
};

// 是否配置了 SMTP。未配置时注册流程自动完成验证，避免本地开发无法登录。
export const isSmtpConfigured = () => Boolean(process.env.SMTP_HOST);

export async function sendMail({ to, subject, html, text }) {
  const client = getTransporter();
  if (!client) return false;
  try {
    await client.sendMail({
      from: `${sender.name} <${sender.address}>`,
      to,
      subject,
      html,
      text,
    });
    return true;
  } catch (error) {
    console.error("邮件发送失败:", error.message);
    return false;
  }
}
