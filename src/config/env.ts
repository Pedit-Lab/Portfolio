// PEDIT Lab Environment Configuration Module
export interface EnvironmentConfig {
  appName: string;
  companyEmail: string;
  companyPhone: string;
  whatsappNumber: string;
  socialLinks: Record<'linkedin' | 'facebook' | 'twitter' | 'github' | 'instagram' | 'tiktok' | 'youtube' | 'whatsapp' | 'medium', string>;
  companyLocation: string;
  emailjsServiceId: string;
  emailjsTemplateId: string;
  emailjsPublicKey: string;
}

function socialUrl(value: string | undefined): string {
  const href = value?.trim() ?? '';
  if (!href) return '';
  try {
    const { protocol } = new URL(href);
    return protocol === 'https:' || protocol === 'http:' ? href : '';
  } catch {
    return '';
  }
}

export const envConfig: EnvironmentConfig = {
  appName: import.meta.env?.VITE_APP_NAME || 'PEDIT Lab',
  companyEmail: import.meta.env?.VITE_COMPANY_EMAIL || 'hello@peditlab.com',
  companyPhone: import.meta.env?.VITE_COMPANY_PHONE || '+94 (11) 234-5678',
  whatsappNumber: import.meta.env?.VITE_WHATSAPP_NUMBER || '94770326202',
  socialLinks: {
    linkedin: socialUrl(import.meta.env.VITE_SOCIAL_LINKEDIN_URL),
    facebook: socialUrl(import.meta.env.VITE_SOCIAL_FACEBOOK_URL) || 'https://web.facebook.com/peditlab',
    twitter: socialUrl(import.meta.env.VITE_SOCIAL_TWITTER_URL),
    github: socialUrl(import.meta.env.VITE_SOCIAL_GITHUB_URL),
    instagram: socialUrl(import.meta.env.VITE_SOCIAL_INSTAGRAM_URL),
    tiktok: socialUrl(import.meta.env.VITE_SOCIAL_TIKTOK_URL),
    youtube: socialUrl(import.meta.env.VITE_SOCIAL_YOUTUBE_URL),
    whatsapp: socialUrl(import.meta.env.VITE_SOCIAL_WHATSAPP_URL),
    medium: socialUrl(import.meta.env.VITE_SOCIAL_MEDIUM_URL) || 'https://medium.com/@peditlab',
  },
  companyLocation: import.meta.env?.VITE_COMPANY_LOCATION || 'Tech Innovation Hub, Cyber Tower 04, Colombo, Sri Lanka',
  emailjsServiceId: import.meta.env?.VITE_EMAILJS_SERVICE_ID || '',
  emailjsTemplateId: import.meta.env?.VITE_EMAILJS_TEMPLATE_ID || '',
  emailjsPublicKey: import.meta.env?.VITE_EMAILJS_PUBLIC_KEY || '',
};
