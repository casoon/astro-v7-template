import { z } from 'astro/zod';
import { defineAction } from 'astro:actions';

// Visitors see the localized `contact.error.*` texts from src/i18n, not Zod's messages.
const contactMessageSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.email(),
  subject: z.string().trim().min(1).max(200),
  message: z.string().trim().min(1).max(5000),
});

type ContactMessage = z.infer<typeof contactMessageSchema>;

/**
 * Delivery hook — the template ships without a mail provider.
 * Replace the body with your provider call (Cloudflare Email Service, Resend, a queue, …)
 * and return `true` once the message was actually handed off. While this returns `false`,
 * the contact page tells visitors that the form is a demo.
 */
async function deliverContactMessage(message: ContactMessage): Promise<boolean> {
  if (import.meta.env.DEV) {
    console.info('[contact] Not delivered (no provider configured):', message.subject);
  }
  return false;
}

export const submitContactForm = defineAction({
  accept: 'form',
  input: contactMessageSchema.extend({
    // Honeypot: visually hidden field that only bots fill in.
    website: z.string().max(200).optional(),
  }),
  handler: async ({ website, ...message }) => {
    // Pretend success so bots get no signal, but drop the message.
    if (website) return { delivered: true };
    return { delivered: await deliverContactMessage(message) };
  },
});
