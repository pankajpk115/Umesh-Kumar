import nodemailer from 'nodemailer';

export const sendEmail = async (req, res) => {
  const { name, email, subject, message } = req.body;

  if (!name || !email || !subject || !message) {
    return res.status(400).json({ success: false, message: 'All fields are required' });
  }

  // Check if email credentials are configured
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.error('Email credentials not configured');
    return res.status(500).json({
      success: false,
      message: 'Email service not configured. Please contact administrator.'
    });
  }

  try {
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 587,                // Try 587 with STARTTLS (more reliable than 465)
      secure: false,            // false for 587, true for 465
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,  // Use Gmail App Password
      },
      connectionTimeout: 10000,  // 10 seconds connection timeout
      greetingTimeout: 10000,    // 10 seconds greeting timeout
      socketTimeout: 15000,      // 15 seconds socket timeout
    });

    // Verify connection first
    await transporter.verify();
    console.log('✅ SMTP connection verified');

    const mailOptions = {
      from: `"${name}" <${process.env.EMAIL_USER}>`,
      replyTo: email,
      to: process.env.EMAIL_USER,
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
          <p style="color: #9ca3af; font-size: 12px;">Sent from your portfolio website contact form</p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log('✅ Email sent successfully to', process.env.EMAIL_USER);

    return res.json({ success: true, message: 'Email sent successfully' });
  } catch (error) {
    console.error('❌ Email error:', error.message);

    // Provide more specific error messages
    let errorMessage = 'Failed to send email';
    if (error.code === 'ECONNECTION' || error.code === 'ETIMEDOUT') {
      errorMessage = 'Connection to email server timed out. Please try again.';
    } else if (error.code === 'EAUTH') {
      errorMessage = 'Email authentication failed. Please check credentials.';
    }

    res.status(500).json({
      success: false,
      message: errorMessage,
      error: process.env.NODE_ENV !== 'production' ? error.message : undefined
    });
  }
};
