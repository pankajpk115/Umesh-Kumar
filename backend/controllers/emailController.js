import { Resend } from 'resend';
import nodemailer from 'nodemailer';

export const sendEmail = async (req, res) => {
  const { name, email, subject, message } = req.body;

  if (!name || !email || !subject || !message) {
    return res.status(400).json({ success: false, message: 'All fields are required' });
  }

  // Try Resend first (works on Render), fallback to nodemailer
  if (process.env.RESEND_API_KEY) {
    try {
      const resend = new Resend(process.env.RESEND_API_KEY);

      const { data, error } = await resend.emails.send({
        from: 'Portfolio Contact <onboarding@resend.dev>',  // Use your verified domain or default
        to: process.env.EMAIL_USER || 'your-email@gmail.com',
        replyTo: email,
        subject: `Portfolio Contact: ${subject}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #7c3aed;">New Contact Form Submission</h2>
            <hr style="border: 1px solid #e5e7eb;">
            <p><strong>Name:</strong> ${name}</p>
            <p><strong>Email:</strong> <a href="mailto:${email}">${email}</a></p>
            <p><strong>Subject:</strong> ${subject}</p>
            <p><strong>Message:</strong></p>
            <div style="background: #f3f4f6; padding: 15px; border-radius: 8px;">
              ${message.replace(/\n/g, '<br>')}
            </div>
            <hr style="border: 1px solid #e5e7eb; margin-top: 20px;">
            <p style="color: #9ca3af; font-size: 12px;">Sent from portfolio contact form</p>
          </div>
        `,
      });

      if (error) {
        console.error('❌ Resend error:', error);
        return res.status(500).json({ success: false, message: error.message });
      }

      console.log('✅ Email sent via Resend:', data?.id);
      return res.json({ success: true, message: 'Email sent successfully' });
    } catch (error) {
      console.error('❌ Resend error:', error);
      return res.status(500).json({ success: false, message: 'Failed to send email' });
    }
  }

  // Fallback: Try Nodemailer (for local dev or non-Render hosts)
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    return res.status(500).json({
      success: false,
      message: 'Email service not configured. Set RESEND_API_KEY or EMAIL_USER/EMAIL_PASS.'
    });
  }

  try {
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 587,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
    });

    await transporter.verify();

    await transporter.sendMail({
      from: `"${name}" <${process.env.EMAIL_USER}>`,
      replyTo: email,
      to: process.env.EMAIL_USER,
      subject: `Portfolio Contact: ${subject}`,
      html: `
        <h2>New Contact Form Submission</h2>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Subject:</strong> ${subject}</p>
        <p><strong>Message:</strong></p>
        <div style="background: #f3f4f6; padding: 15px; border-radius: 8px;">
          ${message.replace(/\n/g, '<br>')}
        </div>
      `,
    });

    console.log('✅ Email sent via Nodemailer');
    return res.json({ success: true, message: 'Email sent successfully' });
  } catch (error) {
    console.error('❌ Nodemailer error:', error.message);

    let errorMessage = 'Failed to send email';
    if (error.code === 'ECONNECTION' || error.code === 'ETIMEDOUT') {
      errorMessage = 'SMTP blocked. Please use Resend API instead (set RESEND_API_KEY).';
    } else if (error.code === 'EAUTH') {
      errorMessage = 'Email authentication failed.';
    }

    res.status(500).json({ success: false, message: errorMessage });
  }
};
