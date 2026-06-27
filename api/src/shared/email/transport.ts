import nodemailer from 'nodemailer'
import { env } from '@/configs/env'

const transporter = nodemailer.createTransport({
  host: env.SMTP_HOST || 'smtp.example.com',
  port: env.SMTP_PORT || 587,
  secure: false,
  auth: {
    user: env.SMTP_USER,
    pass: env.SMTP_PASS,
  },
})

export const sendVerificationEmail = async (email: string, url: string): Promise<void> => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto;">
      <h2>Verify Your Email</h2>
      <p>Click the link below to verify your email address:</p>
      <a href="${url}" style="display: inline-block; padding: 12px 24px; background: #000; color: #fff; text-decoration: none; border-radius: 6px;">
        Verify Email
      </a>
      <p style="margin-top: 16px; color: #666;">This link expires in 24 hours.</p>
      <p style="color: #666;">If you didn't request this, please ignore this email.</p>
    </div>
  `

  await transporter.sendMail({
    from: `"Ecommerce" <${env.SMTP_USER}>`,
    to: email,
    subject: 'Verify your email',
    html,
  })
}

export const sendPasswordResetEmail = async (email: string, url: string): Promise<void> => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto;">
      <h2>Reset Your Password</h2>
      <p>Click the link below to reset your password:</p>
      <a href="${url}" style="display: inline-block; padding: 12px 24px; background: #000; color: #fff; text-decoration: none; border-radius: 6px;">
        Reset Password
      </a>
      <p style="margin-top: 16px; color: #666;">This link expires in 1 hour.</p>
      <p style="color: #666;">If you didn't request this, please ignore this email.</p>
    </div>
  `

  await transporter.sendMail({
    from: `"Ecommerce" <${env.SMTP_USER}>`,
    to: email,
    subject: 'Reset your password',
    html,
  })
}

export const sendWelcomeEmail = async (email: string, password: string): Promise<void> => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto;">
      <h2>Welcome to Ecommerce Admin</h2>
      <p>An admin account has been created for you.</p>
      <p><strong>Email:</strong> ${email}</p>
      <p><strong>Password:</strong> ${password}</p>
      <p>Please log in and change your password.</p>
    </div>
  `

  await transporter.sendMail({
    from: `"Ecommerce Admin" <${env.SMTP_USER}>`,
    to: email,
    subject: 'Your admin account has been created',
    html,
  })
}

export default transporter
