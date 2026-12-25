// Azure Functions entry point for POST /api/contact.
import { app } from '@azure/functions';
import nodemailer from 'nodemailer';
import { createReceiver, limits } from './enquiry.js';

let mail;
const receive = createReceiver({
  settings: process.env,
  log: (...args) => console.error(...args),
  async send(message) {
    // Any provider with SMTP works. Fail within the time the form will wait.
    mail ??= nodemailer.createTransport({
      url: process.env.SMTP_URL,
      connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 15000,
      disableFileAccess: true, disableUrlAccess: true
    });
    await mail.sendMail(message);
  }
});

app.http('contact', {
  route: 'contact',
  methods: ['POST'],
  authLevel: 'anonymous',
  async handler(request) {
    const type = request.headers.get('content-type');
    // Refuse a large body before reading it when its size is declared.
    const large = Number(request.headers.get('content-length')) > limits.bytes;
    const { status, body } = large
      ? { status: 413, body: { error: 'size' } }
      : await receive({ type, body: await request.text() });
    return { status, jsonBody: body, headers: { 'Cache-Control': 'no-store' } };
  }
});
