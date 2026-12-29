export const heroData = {
  image: "/assets/images/home/hero/hero.jpg",
  bgShape: "/assets/images/home/hero/hero-bg-animated.svg",
  imageAlt: "hero-image",
  title: "Every community,\nExpertly managed",
  button: {
    label: "Explore Services",
    href: "#",
  },
};

export const aboutData = {
  // the no-break space keeps "for everyone." together on one line
  title: "At Unity Excellence, we create safe, thriving communities for\u00a0everyone.",
  description:
    "We combine transparency, responsiveness, and professional expertise to manage every aspect of community living with care, ensuring residents enjoy peace of mind.",
  button: {
    label: "More About Us",
    href: "#",
  },
  images: [
    { src: "/assets/images/home/about/1.jpg", alt: "Residential community" },
    { src: "/assets/images/home/about/2.jpg", alt: "Happy family" },
    { src: "/assets/images/home/about/3.jpg", alt: "Security monitoring" },
    { src: "/assets/images/home/about/4.jpg", alt: "Property management team" },
  ],
};

export const highlightsData = {
  slides: [
    {
      video: "/assets/videos/home/highlights/1.mp4",
      // shown until the video has its first frame
      thumb: "/assets/videos/home/highlights/1-thumb.png",
      title: "Protecting every owner's\ninvestment",
      subtitle: "Well-maintained common areas and compliant governance",
      description:
        "We ensure common areas remain clean, safe, and well-maintained while upholding transparent governance and regulatory compliance.",
    },
    {
      video: "/assets/videos/home/highlights/1.mp4",
      thumb: "/assets/videos/home/highlights/1-thumb.png",
      title: "Keeping every resident\ninformed",
      subtitle: "Timely updates, open channels and responsive support",
      description:
        "We keep owners and residents informed through regular updates, accessible records, and prompt responses to every enquiry.",
    },
    {
      video: "/assets/videos/home/highlights/1.mp4",
      thumb: "/assets/videos/home/highlights/1-thumb.png",
      title: "Managing service charges\nwith clarity",
      subtitle: "Accurate budgets and transparent financial reporting",
      description:
        "We prepare realistic budgets, collect service charges efficiently, and provide clear financial reports that owners can trust.",
    },
    {
      video: "/assets/videos/home/highlights/1.mp4",
      thumb: "/assets/videos/home/highlights/1-thumb.png",
      title: "Reliable care for every\ncommunity",
      subtitle: "Planned maintenance and carefully vetted service partners",
      description:
        "We schedule preventive maintenance, manage qualified contractors, and resolve issues quickly before they affect residents.",
    },
  ],
};

export const servicesData = {
  title: "Our services",
  description:
    "We ensure common areas remain clean, safe, and well-maintained while upholding transparent",
  background: "/assets/images/home/services/service-bg.jpg",
  bgShape: "/assets/images/home/services/service-bg-animated.svg",
  services: [
    {
      title: "Governance & Administration",
      description: "Keeping common areas welcoming and systems reliable.",
      image: "/assets/images/home/services/list/1.jpg",
    },
    {
      title: "Financial Management & Reporting",
      description: "Keeping common areas welcoming and systems reliable.",
      image: "/assets/images/home/hero/hero.jpg", // dummy until the real service images arrive
    },
    {
      title: "Facilities & Maintenance",
      description: "Keeping common areas welcoming and systems reliable.",
      image: "/assets/images/home/survey/survey-left.jpg",
    },
    {
      title: "Security & Safety Management",
      description: "Keeping common areas welcoming and systems reliable.",
      image: "/assets/videos/home/highlights/1-thumb.png",
    },
    {
      title: "Technology & Smart Management Solutions",
      description: "Keeping common areas welcoming and systems reliable.",
      image: "/assets/images/home/hero/hero.jpg",
    },
  ],
};

export const excellenceData = {
  title: "Why\nUnity Excellence",
  description:
    "Our approach blends transparency, responsiveness, and professional expertise across all aspects of association management from facilities and finances to compliance and communication.",
  features: [
    { icon: "/assets/images/home/excellence/icons/1-animated.svg", title: "Certified Professionals" },
    { icon: "/assets/images/home/excellence/icons/2-animated.svg", title: "24/7 Support" },
    { icon: "/assets/images/home/excellence/icons/3-animated.svg", title: "Full Transparency" },
    { icon: "/assets/images/home/excellence/icons/4-animated.svg", title: "Community Support" },
  ],
};

export const testimonialsData = {
  title: "What Our Partners Say",
  marks: {
    open: "/assets/icons/common/left-quote.svg",
    close: "/assets/icons/common/right-quote.svg",
  },
  items: [
    {
      quote:
        "Unity Excellence has brought a new level of transparency and efficiency to our community. Their proactive approach, attention to detail, and commitment to residents make a noticeable difference in everyday living.",
      name: "Ahmed Rahman",
      role: "Owners Association Board Member",
      place: "Harmony Residences, Dubai",
    },
    // the same quote again until the real second one arrives
    {
      quote:
        "Unity Excellence has brought a new level of transparency and efficiency to our community. Their proactive approach, attention to detail, and commitment to residents make a noticeable difference in everyday living.",
      name: "Ahmed Rahman",
      role: "Owners Association Board Member",
      place: "Harmony Residences, Dubai",
    },
  ],
};

export const surveyData = {
  image: "/assets/images/home/survey/survey-left.jpg",
  imageAlt: "Community manager meeting a resident",
  title: "Help us understand\nyour community",
  description: "Your daily feedback shapes the future of your neighborhood. Share your thoughts.",
  button: {
    label: "Take the Survey",
    href: "#",
  },
};

export const newsData = {
  title: "Latest news",
  button: {
    label: "View All News",
    href: "#",
  },
  news: [
    {
      image: "/assets/images/home/news/1.jpg",
      title: "Unity excellence strengthens community management services",
      category: "Community",
      date: "20/10/2026",
      href: "#",
    },
    {
      image: "/assets/images/home/news/2.jpg",
      title: "Advancing safety through smarter security solutions",
      category: "Safety & Security",
      date: "15/09/2026",
      href: "#",
    },
    {
      image: "/assets/images/home/news/3.jpg",
      title: "Proactive maintenance for better community living",
      category: "Facilities",
      date: "10/09/2026",
      href: "#",
    },
    {
      image: "/assets/images/home/news/4.jpg",
      title: "Building trust through transparent community governance",
      category: "Governance",
      date: "10/09/2026",
      href: "#",
    },
  ],
};
