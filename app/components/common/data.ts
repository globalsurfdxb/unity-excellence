export const headerData = {
  logo: "/assets/logos/logo-primary.svg",
  button: {
    label: "Enquire Now",
    href: "#",
  },
};

export const footerData = {
  background: "/assets/images/footer/footer-bg.jpg",
  bgShape: "/assets/images/footer/footer-bg-animated.svg",
  title: "Let's talk about your community",
  description:
    "We're here to listen, support, and help your community thrive. Whether you have a question, need assistance",
  button: {
    label: "Enquire Now",
    href: "#",
  },
  contact: {
    phone: "+971 800 468429",
    email: "email@unityex.ae",
    address: "Park heights Square 1,\nDubai Hills, Dubai",
  },
  logo: "/assets/logos/logo-white.svg",
  navLinks: [
    { label: "Home", href: "/" },
    { label: "About us", href: "#" },
    { label: "Portfolio", href: "#" },
    { label: "News", href: "#" },
    { label: "Services", href: "#" },
  ],
  socials: [
    { label: "LinkedIn", icon: "/assets/images/footer/socials/linkedin.svg", href: "#" },
    { label: "Instagram", icon: "/assets/images/footer/socials/instagram.svg", href: "#" },
    { label: "Facebook", icon: "/assets/images/footer/socials/facebook.svg", href: "#" },
  ],
  legalLinks: [
    { label: "Privacy Policy", href: "#" },
    { label: "Terms of Use", href: "#" },
    { label: "Cookie Policy", href: "#" },
  ],
  copyright: "©2026 Unity Excellence. All Rights Reserved",
};

export const menuData = {
  background: "/assets/images/home/services/service-bg.jpg",
  watermark: "/assets/images/hamburger/ham-watermark-animated.svg",
  logo: footerData.logo,
  button: headerData.button,
  links: [
    { label: "About us", href: "#", children: [] },
    {
      label: "Services",
      href: "#",
      children: [
        { label: "Association Governance & Administration", href: "#" },
        { label: "Financial Management & Reporting", href: "#" },
        { label: "Facilities & Maintenance Management", href: "#" },
        { label: "Security & Safety Management", href: "#" },
        { label: "Technology & Smart Management Solutions", href: "#" },
        { label: "Community Experience Management", href: "#" },
      ],
    },
    { label: "Portfolio", href: "#", children: [] },
    { label: "News", href: "#", children: [] },
    { label: "Contact us", href: "#", children: [] },
  ],
  contact: footerData.contact,
  socials: footerData.socials,
};

export const notFoundData = {
  eyebrow: "Error 404",
  title: "This page has moved on",
  description: "The page you're looking for may have been moved, renamed or no longer exists. Let's get you back to your community.",
  button: {
    label: "Back to Home",
    href: "/",
  },
  shapes: {
    primary: "/assets/images/footer/footer-bg-animated.svg",
    secondary: "/assets/images/home/hero/hero-bg-animated.svg",
  },
};
