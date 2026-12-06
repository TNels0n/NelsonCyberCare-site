export const DEFAULT_CONTENT = {
  schemaVersion: 1,
  business: {
    name: "Nelson Cyber Care",
    phone: "916-663-8327",
    email: "nelsoncybercare@gmail.com",
    serviceArea: "Lincoln, CA and nearby Placer County",
    bookingUrl: "",
    contactFormEndpoint: "https://formspree.io/f/mppdkglw"
  },
  theme: {
    background: "#f5f8fa",
    surface: "#ffffff",
    ink: "#14232f",
    muted: "#455a69",
    brand: "#17496b",
    accent: "#1d6b4a",
    fontFamily: "Atkinson Hyperlegible",
    cyberAnimations: true
  },
  pages: {
    home: {
      heroTitle: "Your Wi-Fi, computers, and phones, locked down by someone you can trust.",
      heroLead: "Straightforward home technology and security help in Lincoln, CA and nearby Placer County.",
      aboutHeading: "Technology help you can understand",
      aboutCopy: "Nelson Cyber Care provides practical, plain-language help with home networks, computers, phones, and smart devices.",
      bookingIntro: "Pick a time online, or call or text. Every visit is in person, at your home, and you always type your own passwords."
    },
    senior: {
      title: "Tech help for seniors in Lincoln, CA",
      intro: "Patient, in-person technology help explained in plain language. You stay in control of your devices and passwords."
    },
    homeTech: {
      title: "Home tech help in Lincoln, CA",
      intro: "In-person help with home Wi-Fi, computers, phones, and smart devices in Lincoln and nearby Placer County."
    },
    doorbell: {
      title: "Ring doorbell installation in Lincoln, CA",
      intro: "I install your Ring doorbell and set it up with sensible account, Wi-Fi, and privacy settings. In person, at your home, for a flat price."
    }
  },
  pricing: {
    packages: [
      { key: "basic", name: "Basic", price: 80, summary: "Wi-Fi lockdown and guest Wi-Fi." },
      { key: "regular", name: "Regular", price: 139, summary: "Basic plus protection and updates for up to two computers." },
      { key: "premium", name: "Premium", price: 199, summary: "Regular plus phones, tablets, and smart-device security." }
    ],
    addOns: [
      { name: "Extra smart device", price: 20 },
      { name: "Extra phone, tablet, or computer", price: 40 }
    ],
    services: [
      { name: "New computer or phone setup", price: 80 },
      { name: "Password manager and extra login step", price: 50 },
      { name: "Six-month checkup", price: 50 },
      { name: "Tech lesson (per hour)", price: 45 }
    ],
    travelFee: 10,
    travelMiles: 10,
    doorbell: { withDoorbell: 175, packageBundle: 145, installationOnly: 85 }
  },
  faqs: {
    home: [
      { question: "Will you ask for my passwords?", answer: "No. You type your own passwords and approve your own security prompts." },
      { question: "Can you guarantee complete protection?", answer: "No service can guarantee complete protection. I help close common security gaps and explain practical ways to recognize scams." },
      { question: "What happens if something stops working?", answer: "I record original settings where practical. Questions about completed work within 14 days are included." }
    ],
    senior: [
      { question: "Do you explain things slowly and clearly?", answer: "Yes. I use plain language and can leave you with a simple checklist." },
      { question: "Will you need my passwords?", answer: "No. You enter your own passwords and keep control of your accounts." }
    ],
    homeTech: [
      { question: "What devices do you work with?", answer: "Windows, Mac, Linux, iPhone, iPad, Android, routers, and many smart-home devices." },
      { question: "Do you need my passwords?", answer: "No. You type your own passwords and approve security prompts." }
    ],
    doorbell: [
      { question: "Battery or wired?", answer: "If you do not have working doorbell wiring, a battery model is usually the way to go. I check the setup before we start." },
      { question: "Do I need a Ring subscription?", answer: "Recording and some features require a separate Ring subscription. You choose it and pay Ring directly." },
      { question: "Do I need to be home?", answer: "Yes. Someone should be there so you can enter your own passwords and approve security prompts." }
    ]
  },
  testimonials: {
    source: "Google Sheets (existing public website feed)",
    managedItems: []
  }
};
