import { Resend } from 'resend';
import nodemailer from 'nodemailer';

export const sendEmail = async (req, res) => {
  const { name, email, subject, message } = req.body;

  if (!name || !email || !subject || !message) {
    return res.status(400).json({ success: false, message: 'All fields are required' });
  }

  console.log('📧 ====== EMAIL REQUEST ======');
  console.log('From (Form):', name, '<' + email + '>');
  console.log('To:', process.env.EMAIL_USER);
  console.log('Subject:', subject);
  console.log('Message:', message.substring(0, 100) + '...');
  console.log('RESEND_API_KEY:', process.env.RESEND_API_KEY ? '✅ Set' : '❌ Not set');
  console.log('EMAIL_USER:', process.env.EMAIL_USER || '❌ Not set');
  console.log('==============================');

  // Use Resend API (works on Render)
  if (process.env.RESEND_API_KEY) {
    try {
      console.log('📤 Using Resend API...');
      const resend = new Resend(process.env.RESEND_API_KEY);

      const emailData = {
        from: 'Portfolio Contact <onboarding@resend.dev>',
        to: process.env.EMAIL_USER,
        replyTo: email,
        subject: `Portfolio Contact: ${subject}`,
        html: `
          <h2>New Contact Form Submission</h2>
          <p><strong>Name:</strong> ${name}</p>
          <p><strong>Email:</strong> ${email}</p>
          <p><strong>Subject:</strong> ${subject}</p>
          <p><strong>Message:</strong> ${message.replace(/\n/g, '<br>')}</p>
        `,
      };

      console.log('📬 Sending email:', {
        from: emailData.from,
        to: emailData.to,
        replyTo: emailData.replyTo,
        subject: emailData.subject
      });

      // Resend returns failures as `error` instead of throwing
      const { data, error } = await resend.emails.send(emailData);
      if (error) throw error;

      console.log('✅ Resend response:', data);
      return res.json({ success: true, message: 'Email sent successfully' });
    } catch (error) {
      console.error('❌ Resend error:', error);
      return res.status(500).json({ success: false, message: 'Failed to send email', error: error.message });
    }
  }

  // Fallback: Nodemailer (for local dev)
  try {
    console.log('📤 Using Nodemailer (SMTP)...');
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const mailOptions = {
      from: `"${name}" <${process.env.EMAIL_USER}>`,
      replyTo: email,
      to: process.env.EMAIL_USER,
      subject: `Portfolio Contact: ${subject}`,
      html: `
        <h2>New Contact Form Submission</h2>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Subject:</strong> ${subject}</p>
        <p><strong>Message:</strong> ${message.replace(/\n/g, '<br>')}</p>
      `,
    };

    console.log('📬 Sending email:', {
      from: mailOptions.from,
      to: mailOptions.to,
      replyTo: mailOptions.replyTo,
      subject: mailOptions.subject
    });

    await transporter.sendMail(mailOptions);

    console.log('✅ Email sent successfully via Nodemailer');
    return res.json({ success: true, message: 'Email sent successfully' });
  } catch (error) {
    console.error('❌ Nodemailer error:', error);
    res.status(500).json({ success: false, message: 'Failed to send email', error: error.message });
  }
};
