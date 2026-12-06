/*
 * Make Your Mark packages: the single place to edit content.
 *
 * Everything the page renders from here (package cards, comparison table, add-ons,
 * content calendar, WhatsApp messages) is driven by this object. No HTML edits needed.
 *
 * PRICING
 *   price: null           shows "Custom quote" until the rate is approved.
 *   price: 45000          shows "GYD 45,000 / month". Set currency / period below if needed.
 *   showFrom: true        prefixes "From" (useful for starting prices).
 *
 * DELIVERABLES
 *   A row's `values` are [essential, growth, complete]. Use:
 *     a number or text   shown as is ("12", "Weekly")
 *     true               "Included" (check mark)
 *     false              not included (dash)
 *   Change a number here and the cards and the table both update.
 */
window.FX_SOCIAL = {
  whatsapp: '5927135786',
  currency: 'GYD',
  period: 'month',

  messages: {
    essential: "Hi Fynix Studios, I'm interested in the Make Your Mark package, Essential tier. Could you tell me more about it?",
    growth: "Hi Fynix Studios, I'm interested in the Make Your Mark package, Growth tier. Could you tell me more about it?",
    complete: "Hi Fynix Studios, I'm interested in the Make Your Mark package, Complete tier. Could you tell me more about it?",
    custom: "Hi Fynix Studios, I'd like a customized social media package built around my business. Could we talk about it?",
    consult: "Hi Fynix Studios, I'd like to schedule a consultation about social media and content management for my business.",
    general: "Hi Fynix Studios, I'd like help choosing a social media package."
  },

  featured: 'growth',

  packages: [
    {
      id: 'essential',
      name: 'Essential',
      tagline: 'Establish Your Presence',
      blurb: 'Ideal for small businesses that want professional, consistent social media content while retaining control over their accounts and publishing.',
      price: null,
      showFrom: false,
      cta: 'Ask About Essential'
    },
    {
      id: 'growth',
      name: 'Growth',
      tagline: 'Build Your Audience',
      blurb: 'Ideal for growing businesses looking to improve visibility, increase engagement and maintain an active social media presence without managing everything internally.',
      price: null,
      showFrom: false,
      badge: 'Recommended',
      cta: 'Ask About Growth'
    },
    {
      id: 'complete',
      name: 'Complete',
      tagline: 'Strengthen Your Brand',
      blurb: 'Ideal for established businesses seeking a comprehensive social media solution combining content production, account management, advertising and strategic marketing.',
      price: null,
      showFrom: false,
      cta: 'Ask About Complete'
    }
  ],

  /* [essential, growth, complete]. `headline: true` rows are shown on the package cards. */
  rows: [
    { label: 'Branded social media posts', values: [12, 20, 30], headline: true, unit: 'posts' },
    { label: 'Reels / short-form videos', values: [2, 4, 8], headline: true, unit: 'reels' },
    { label: 'Caption writing', values: [true, true, true] },
    { label: 'Monthly content calendar', values: [true, true, true] },
    { label: 'Seasonal content', values: [true, true, true] },
    { label: 'Content scheduling', values: [false, true, true] },
    { label: 'Social media publishing', values: [false, true, true] },
    { label: 'Monthly content strategy', values: [false, true, true] },
    { label: 'Performance reporting', values: [false, true, true] },
    { label: 'Competitor analysis', values: [false, false, true] },
    { label: 'Campaign planning', values: [false, false, true] },
    { label: 'Paid advertising management', values: [false, false, true] },
    { label: 'Monthly strategy meeting', values: [false, false, true] }
  ],

  addons: [
    'Professional photography',
    'On-location videography',
    'Additional graphic designs',
    'Additional reels and promotional videos',
    'Community and inbox management',
    'Paid advertising campaigns',
    'Brand identity development',
    'Website and landing page development',
    'Digital product catalogues',
    'Influencer campaign coordination',
    'Additional social media platforms'
  ],

  /* Sample content calendar (a mock month). day: 1-based date; img: thumbnail; label: post type.
     Sundays are left empty on purpose (rest day). Add or remove entries freely. */
  calendar: {
    title: 'January 2027',
    startsOn: 5,          // weekday of the 1st, Monday = 1 ... Sunday = 7 (1 Jan 2027 is a Friday)
    days: 31,
    posts: [
      { day: 1, img: 'social/thumbs/t-01.jpg', type: 'Seasonal' },
      { day: 2, img: 'social/thumbs/t-02.jpg', type: 'Promo' },
      { day: 4, img: 'social/thumbs/t-03.jpg', type: 'Product' },
      { day: 5, img: 'social/thumbs/t-04.jpg', type: 'Reel', reel: true },
      { day: 6, img: 'social/thumbs/t-05.jpg', type: 'Educate' },
      { day: 7, img: 'social/thumbs/t-06.jpg', type: 'Special' },
      { day: 8, img: 'social/thumbs/t-07.jpg', type: 'Reel', reel: true },
      { day: 9, img: 'social/thumbs/t-08.jpg', type: 'Story' },
      { day: 11, img: 'social/thumbs/t-09.jpg', type: 'Launch' },
      { day: 12, img: 'social/thumbs/t-10.jpg', type: 'Reel', reel: true },
      { day: 13, img: 'social/thumbs/t-11.jpg', type: 'Product' },
      { day: 14, img: 'social/thumbs/t-12.jpg', type: 'Promo' },
      { day: 15, img: 'social/thumbs/t-13.jpg', type: 'Reel', reel: true },
      { day: 16, img: 'social/thumbs/t-14.jpg', type: 'Promo' },
      { day: 18, img: 'social/thumbs/t-15.jpg', type: 'Product' },
      { day: 19, img: 'social/thumbs/t-16.jpg', type: 'Reel', reel: true },
      { day: 20, img: 'social/thumbs/t-01.jpg', type: 'Educate' },
      { day: 21, img: 'social/thumbs/t-02.jpg', type: 'Special' },
      { day: 22, img: 'social/thumbs/t-03.jpg', type: 'Reel', reel: true },
      { day: 23, img: 'social/thumbs/t-04.jpg', type: 'Story' },
      { day: 25, img: 'social/thumbs/t-05.jpg', type: 'Launch' },
      { day: 26, img: 'social/thumbs/t-06.jpg', type: 'Reel', reel: true },
      { day: 27, img: 'social/thumbs/t-07.jpg', type: 'Product' },
      { day: 28, img: 'social/thumbs/t-08.jpg', type: 'Promo' },
      { day: 29, img: 'social/thumbs/t-09.jpg', type: 'Reel', reel: true },
      { day: 30, img: 'social/thumbs/t-10.jpg', type: 'Promo' }
    ]
  }
};
