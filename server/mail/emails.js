import {
  VERIFICATION_EMAIL_TEMPLATE,
  PASSWORD_RESET_REQUEST_TEMPLATE,
  PASSWORD_RESET_SUCCESS_TEMPLATE,
  WELCOME_EMAIL_TEMPLATE,
} from "./emailtemplates.js";
import { sendMail } from "./mailer.js";

const APP_NAME = process.env.APP_NAME || "HeiQiaoBa EMS";

export const SendVerificationEmail = async (email, verificationcode) => {
  try {
    return await sendMail({
      to: email,
      subject: `${APP_NAME} 邮箱验证`,
      html: VERIFICATION_EMAIL_TEMPLATE
        .replace("{appName}", APP_NAME)
        .replace("{verificationCode}", verificationcode),
    });
  } catch (error) {
    console.error(error.message);
    return false;
  }
};

export const SendWelcomeEmail = async (email, firstname, lastname, role) => {
  const isAdmin = role === "HR-Admin";
  try {
    return await sendMail({
      to: email,
      subject: `欢迎加入 ${APP_NAME}`,
      html: WELCOME_EMAIL_TEMPLATE.replace("{name}", `${firstname} ${lastname}`.trim())
        .replace("{role}", isAdmin ? "管理员" : "成员")
        .replace("{appName}", APP_NAME),
    });
  } catch (error) {
    console.error(error.message);
    return false;
  }
};

export const SendForgotPasswordEmail = async (email, resetURL) => {
  try {
    return await sendMail({
      to: email,
      subject: `${APP_NAME} 重置密码`,
      html: PASSWORD_RESET_REQUEST_TEMPLATE
        .replace("{appName}", APP_NAME)
        .replace("{resetURL}", resetURL),
    });
  } catch (error) {
    console.error(error.message);
    return false;
  }
};

export const SendResetPasswordConfimation = async (email) => {
  try {
    return await sendMail({
      to: email,
      subject: `${APP_NAME} 密码重置成功`,
      html: PASSWORD_RESET_SUCCESS_TEMPLATE.replace("{appName}", APP_NAME),
    });
  } catch (error) {
    console.error(error.message);
    return false;
  }
};
