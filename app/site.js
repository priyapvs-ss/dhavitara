/**
 * Central site configuration for Decor Gallery.
 * Update the WhatsApp number, business contact details, and social links here.
 */
export const siteConfig = {
  businessName: "Decor Gallery",
  brandTitle: "Thambulam Decor Gallery",
  tagline: "Bespoke South Indian Thambulam & Return Gift Artistry",
  description:
    "Handcrafted South Indian wedding Thambulam plates, traditional ceremonial trays, luxury return gifts, and auspicious occasion decor curated with heritage artistry.",
  // Enter digits only with country code (no '+' or spaces), e.g., "919876543210"
  whatsappNumber: "919840012345",
  displayPhone: "+91 98400 12345",
  email: "namaskaram@decorgallery.in",
  location: "Mylapore, Chennai, Tamil Nadu",
  workingHours: "Mon – Sat: 10:00 AM – 8:00 PM IST",
  socialLinks: {
    instagram: "https://instagram.com",
    facebook: "https://facebook.com",
    pinterest: "https://pinterest.com",
  },
};

/**
 * Generates a formatted WhatsApp URL for a specific design or general enquiry.
 * @param {string} [designName] - Optional name of the selected Thambulam design.
 * @returns {string} Ready-to-open wa.me URL.
 */
export function getWhatsAppUrl(designName) {
  const message = designName
    ? `Hi, I visited your Thambulam Decor Gallery website. I am interested in the ${designName}. Please share the price and details.`
    : `Hi, I visited your Thambulam Decor Gallery website. I would like to enquire about custom Thambulam decorations and bulk orders.`;

  return `https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
