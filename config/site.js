/**
 * Central site configuration for Dhavitara – Beauty of Tradition.
 * Update the WhatsApp number, business contact details, and social links here.
 */
export const siteConfig = {
  businessName: "Dhavitara",
  brandTitle: "Dhavitara – Beauty of Tradition",
  tagline: "Beauty of Tradition · Thambulam, Antique Jewellery, Sarees & Kurta Sets",
  description:
    "Handcrafted Karnataka wedding Thambulam plates, Bagina trays, Antique & Temple Jewellery, Mysore Silk & Ilkal Sarees, and Festive Kurta Sets by Dhavitara – Beauty of Tradition.",
  // Enter digits only with country code (no '+' or spaces), e.g., "919876543210"
  whatsappNumber: "919840012345",
  displayPhone: "+91 98400 12345",
  email: "namaskara@dhavitara.in",
  location: "Malleshwaram, Bengaluru, Karnataka",
  workingHours: "Mon – Sat: 10:00 AM – 8:00 PM IST",
  socialLinks: {
    instagram: "https://instagram.com",
    facebook: "https://facebook.com",
    pinterest: "https://pinterest.com",
  },
};

/**
 * Generates a formatted WhatsApp URL for a specific design or general enquiry.
 * @param {string} [designName] - Optional name of the selected design.
 * @param {string} [mainCollection] - Optional main collection name.
 * @returns {string} Ready-to-open wa.me URL.
 */
export function getWhatsAppUrl(designName, mainCollection) {
  let message;

  if (designName) {
    if (mainCollection && mainCollection !== "Thambulam") {
      message = `Hi, I visited Dhavitara – Beauty of Tradition. I am interested in the ${designName} from your ${mainCollection} collection. Please share the price and details.`;
    } else {
      message = `Hi, I visited your Thambulam Decor Gallery website. I am interested in the ${designName}. Please share the price and details.`;
    }
  } else if (mainCollection) {
    message = `Hi, I visited Dhavitara – Beauty of Tradition. I would like to enquire about your ${mainCollection} collection.`;
  } else {
    message = `Hi, I visited Dhavitara – Beauty of Tradition. I would like to enquire about your Thambulam, Antique Jewellery, Sarees, and Kurta Sets collections.`;
  }

  return `https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
