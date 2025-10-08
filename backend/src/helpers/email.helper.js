import nodemailer from "nodemailer";
import config from "../config.js";

/**
 * Configuración del transportador de email
 */
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: config.emailUser,
    pass: config.emailPass
  }
});

/**
 * Enviar email
 */
export const sendEmail = async ({ to, subject, html }) => {
  try {
    const info = await transporter.sendMail({
      from: `"Control de Gastos" <${config.emailUser}>`,
      to,
      subject,
      html
    });

    console.log("✅ Email enviado:", info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("❌ Error al enviar email:", error);
    return { success: false, error: error.message };
  }
};

/**
 * Enviar email de bienvenida
 */
export const sendWelcomeEmail = async (userEmail, userName) => {
  const html = `
    <h1>¡Bienvenido a Control de Gastos!</h1>
    <p>Hola ${userName},</p>
    <p>Gracias por registrarte en nuestra aplicación.</p>
    <p>Ahora puedes comenzar a llevar el control de tus finanzas personales.</p>
    <br>
    <p>Saludos,</p>
    <p>El equipo de Control de Gastos</p>
  `;

  return await sendEmail({
    to: userEmail,
    subject: "Bienvenido a Control de Gastos",
    html
  });
};