import { Resend } from 'resend';
import nodemailer from 'nodemailer';

// The longest each field may be. The form on the site uses the same limits.
const LIMITS = { name: 100, email: 254, subject: 200, message: 6000 };
const EMAIL = /^[^\s@<>"',;:]+@[^\s@<>"',;:]+\.[^\s@<>"',;:]+$/;

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escapeHtml = (text) => text.replace(/[&<>"']/g, (c) => ESCAPES[c]);

/** Returns the cleaned fields, or a `problem` to tell the visitor about */
export const readForm = (body) => {
  const form = {};
  for (const [field, limit] of Object.entries(LIMITS)) {
    const value = body?.[field];
    if (typeof value !== 'string' || !value.trim()) return { problem: 'All fields are required' };
    if (value.length > limit) return { problem: `The ${field} is too long` };
    // Only the message may have line breaks. Elsewhere they could add lines to the email's header.
    form[field] = field === 'message' ? value.trim() : value.replace(/[\u0000-\u001f\u007f]+/g, ' ').trim();
  }
  if (!EMAIL.test(form.email)) return { problem: 'Please enter a valid email address' };
  return { form };
};

export const composeEmail = ({ name, email, subject, message }) => ({
  replyTo: email,
  subject: `Portfolio Contact: ${subject}`,
  text: `Name: ${name}\nEmail: ${email}\nSubject: ${subject}\n\n${message}`,
  html: `
    <h2>New Contact Form Submission</h2>
    <p><strong>Name:</strong> ${escapeHtml(name)}</p>
    <p><strong>Email:</strong> ${escapeHtml(email)}</p>
    <p><strong>Subject:</strong> ${escapeHtml(subject)}</p>
    <p><strong>Message:</strong><br>${escapeHtml(message).replace(/\r?\n/g, '<br>')}</p>
  `,
});

const deliver = async (form) => {
  const mail = { to: process.env.EMAIL_USER, ...composeEmail(form) };

  // Resend works on Render, which blocks SMTP
  if (process.env.RESEND_API_KEY) {
    const resend = new Resend(process.env.RESEND_API_KEY);
    // Resend returns failures as `error` instead of throwing
    const { error } = await resend.emails.send({ from: 'Portfolio Contact <onboarding@resend.dev>', ...mail });
    if (error) throw new Error(error.message);
    return;
  }

  // Gmail, for local development
  const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
  });
  await transporter.sendMail({ from: { name: form.name, address: process.env.EMAIL_USER }, ...mail });
};

/** Refuses a bad form before it counts towards the visitor's limit */
export const checkForm = (req, res, next) => {
  const { form, problem } = readForm(req.body);
  if (problem) return res.status(400).json({ success: false, message: problem });
  req.form = form;
  next();
};

export const sendEmail = async (req, res) => {
  try {
    await deliver(req.form);
    res.json({ success: true, message: 'Email sent successfully' });
  } catch (error) {
    // The reason is for the server log only
    console.error('❌ Contact email failed:', error.message);
    res.status(500).json({ success: false, message: 'The email could not be sent' });
  }
};
