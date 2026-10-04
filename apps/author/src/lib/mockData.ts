import { ActivityLog, MediaItem, Page, Post } from '../types';

export const INITIAL_POSTS: Post[] = [];

export const INITIAL_PAGES: Page[] = [
  {
    id: 'page_about',
    title: 'About Us',
    slug: 'about-us',
    content: `
<h2>About Naya Andaaz</h2>
<p>Naya Andaaz is an independent digital publication exploring the frontiers of modern lifestyle, entertainment, beauty, wellness, fashion, relationships, culture, and visionary living.</p>
<p>Naya Andaaz stands at the intersection of engaging storytelling, authentic perspectives, and inspiring lifestyle journalism for contemporary readers.</p>
    `,
    featuredImage: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1200&q=80',
    status: 'published',
    authorId: 'admin',
    authorName: 'Editorial Staff',
    seoTitle: 'About Us — Mission & Editorial Philosophy | Naya Andaaz',
    metaDescription: 'Learn about Naya Andaaz, our editorial team, and dedication to modern lifestyle and cultural storytelling.',
    publishedAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-08-01T00:00:00Z',
    createdAt: '2026-01-01T00:00:00Z',
  },
  {
    id: 'page_contact',
    title: 'Contact Us',
    slug: 'contact-us',
    content: `
<h2>Get in Touch with Naya Andaaz</h2>
<p>We welcome editorial pitches, press releases, advertising collaborations, and general inquiries from our community.</p>
<p><strong>Editorial Desk & Inquiries:</strong> hello@nayaandaaz.com<br /><strong>Advertising & Partnerships:</strong> hello@nayaandaaz.com<br /><strong>Press Office:</strong> hello@nayaandaaz.com</p>
    `,
    featuredImage: 'https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?auto=format&fit=crop&w=1200&q=80',
    status: 'published',
    authorId: 'admin',
    authorName: 'Editorial Staff',
    seoTitle: 'Contact Us — Editorial & Business Inquiries | Naya Andaaz',
    metaDescription: 'Get in touch with Naya Andaaz editorial desk, advertising team, and press office. Reach us at hello@nayaandaaz.com.',
    publishedAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-08-01T00:00:00Z',
    createdAt: '2026-01-01T00:00:00Z',
  },
  {
    id: 'page_privacy',
    title: 'Privacy Policy',
    slug: 'privacy-policy',
    content: `
<h2>Privacy Policy</h2>
<p>At Naya Andaaz, accessible from https://www.nayaandaaz.com, one of our main priorities is the privacy of our visitors. This Privacy Policy document contains types of information that is collected and recorded by Naya Andaaz and how we use it.</p>
<p>We respect your privacy and never sell or monetize personal identification data.</p>
    `,
    status: 'published',
    authorId: 'admin',
    authorName: 'Editorial Staff',
    seoTitle: 'Privacy Policy | Naya Andaaz',
    metaDescription: 'Privacy Policy and data protection guidelines for Naya Andaaz. Learn how we handle and protect your information.',
    publishedAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-08-01T00:00:00Z',
    createdAt: '2026-01-01T00:00:00Z',
  },
  {
    id: 'page_terms',
    title: 'Terms & Conditions',
    slug: 'terms-and-conditions',
    content: `
<h2>1. Acceptance of Terms</h2>
<p>Welcome to Naya Andaaz (accessible at www.nayaandaaz.com). These Terms &amp; Conditions govern your access to and use of our digital publication, features, and content. By accessing or using our platform, you accept and agree to be bound by these terms.</p>

<h2>2. Permitted Use &amp; Acceptable Behavior</h2>
<p>Naya Andaaz is provided for your personal, non-commercial reading and informational enjoyment. You agree not to engage in unauthorized data scraping, harvesting, or reverse-engineering of our editorial material. Automated crawling or extraction is strictly prohibited without prior written consent.</p>

<h2>3. Content Disclaimers &amp; Advice Notice</h2>
<p>Articles covering health, wellness, beauty, nutrition, finance, or lifestyle are created for informative and entertainment purposes only. They do not constitute certified medical, diagnostic, legal, or licensed financial advice. Readers should always consult certified professionals regarding specific health, fitness, or financial decisions.</p>

<h2>4. Intellectual Property &amp; Copyright</h2>
<p>All editorial articles, original photographs, graphics, layouts, and brand assets on Naya Andaaz are protected by copyright and intellectual property laws. You may not republish, syndicate, or redistribute content without express permission.</p>

<h2>5. User Submissions &amp; Comments</h2>
<p>Reader comments and editorial contributions must adhere to our community guidelines. Defamatory, abusive, or unlawful submissions will be removed.</p>

<h2>6. Advertising &amp; Sponsored Content</h2>
<p>Sponsored content and commercial partnerships are clearly identified to our audience. We maintain editorial independence from commercial sponsors.</p>

<h2>7. Governing Law &amp; Contact</h2>
<p>These terms are governed by the laws of India. For editorial inquiries or grievance redressal, contact our desk at hello@nayaandaaz.com.</p>
    `,
    status: 'published',
    authorId: 'admin',
    authorName: 'Editorial Staff',
    seoTitle: 'Terms & Conditions | Naya Andaaz',
    metaDescription: 'Read the Terms & Conditions governing the use of Naya Andaaz, including editorial content, intellectual property, advertising, and website policies.',
    publishedAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-08-01T00:00:00Z',
    createdAt: '2026-01-01T00:00:00Z',
  }
];

export const INITIAL_MEDIA: MediaItem[] = [];

export const INITIAL_ACTIVITY_LOGS: ActivityLog[] = [];
