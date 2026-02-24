import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

interface EmailAttachment {
  filename: string;
  content: string; // base64 encoded
  contentType: string;
}

interface EmailRequest {
  to: string;
  subject: string;
  html: string;
  attachments?: EmailAttachment[];
}

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
});

function getUserFriendlyError(error: unknown): string {
  if (!(error instanceof Error)) return 'Erreur inconnue lors de l\'envoi de l\'email';
  
  const msg = error.message.toLowerCase();
  
  if (msg.includes('enotfound') || msg.includes('getaddrinfo')) {
    return 'Impossible de se connecter au serveur d\'email. Vérifiez votre connexion internet et réessayez.';
  }
  if (msg.includes('etimedout') || msg.includes('timeout')) {
    return 'Le serveur d\'email ne répond pas (délai dépassé). Réessayez dans quelques instants.';
  }
  if (msg.includes('econnrefused')) {
    return 'Connexion au serveur d\'email refusée. Réessayez dans quelques instants.';
  }
  if (msg.includes('econnreset')) {
    return 'La connexion au serveur d\'email a été interrompue. Réessayez.';
  }
  if (msg.includes('invalid login') || msg.includes('authentication')) {
    return 'Erreur d\'authentification avec le serveur d\'email. Vérifiez les identifiants SMTP.';
  }
  
  return error.message;
}

async function sendWithRetry(mailOptions: nodemailer.SendMailOptions, maxRetries = 2): Promise<void> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      await transporter.sendMail(mailOptions);
      return;
    } catch (error) {
      lastError = error;
      const isRetryable = error instanceof Error && (
        error.message.includes('ENOTFOUND') ||
        error.message.includes('ETIMEDOUT') ||
        error.message.includes('ECONNRESET') ||
        error.message.includes('ECONNREFUSED')
      );
      if (!isRetryable || attempt === maxRetries) {
        throw error;
      }
      // Wait before retrying (1s, then 2s)
      await new Promise(resolve => setTimeout(resolve, (attempt + 1) * 1000));
      console.log(`Email send retry ${attempt + 1}/${maxRetries}...`);
    }
  }
  throw lastError;
}

export async function POST(request: NextRequest) {
  try {
    const body: EmailRequest = await request.json();

    if (!body.to || !body.subject || !body.html) {
      return NextResponse.json(
        { error: 'Champs requis manquants: to, subject, html' },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(body.to)) {
      return NextResponse.json(
        { error: 'Adresse email invalide' },
        { status: 400 }
      );
    }

    const mailOptions: nodemailer.SendMailOptions = {
      from: process.env.SMTP_FROM || '"SAS JOEL" <payment@monjoel.com>',
      to: body.to,
      subject: body.subject,
      html: body.html,
    };

    // Add attachments if provided
    if (body.attachments && body.attachments.length > 0) {
      mailOptions.attachments = body.attachments.map((att) => ({
        filename: att.filename,
        content: Buffer.from(att.content, 'base64'),
        contentType: att.contentType,
      }));
    }

    await sendWithRetry(mailOptions);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error sending email:', error);
    return NextResponse.json(
      { error: getUserFriendlyError(error) },
      { status: 500 }
    );
  }
}
