
export const DEFAULT_CONTENT = {
  schemaVersion: 1,

  business: {
    name: "Nelson Cyber Care",
    phone: "916-663-8327",
    email: "nelsoncybercare@gmail.com",
    serviceArea: "Lincoln, CA and nearby Placer County",
    bookingUrl: "https://calendar.google.com/calendar/appointments/schedules/AcZssZ2_1FjM5yVhm6fd9FENfe5Lv7NrwHH4R0P5DwNzAmJ6MmynjAkqhkUmscg21gQEQPvdGPUbUwVG?gv=true",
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

      heroLead: "I’m Tyler Nelson, a U.S. Marine Corps Reserve member with cyber training. I help individuals, families, and small businesses in Lincoln, CA and nearby Placer County stay safe from scams, hackers, and lost data, in plain language.",

      aboutHeading: "About Tyler",

      aboutCopy: "I’m a member of the U.S. Marine Corps Reserve and a graduate of the Joint Cyber Analysis Course. I’m also a college student studying toward a career in cybersecurity with specialization in software engineering. I started Nelson Cyber Care because most people never get hands-on help protecting the devices they use every day, and the scams aimed at them keep getting more convincing.\n\nI live in Lincoln, CA and serve the surrounding Placer County area.",

      bookingIntro: "Pick a time online, send me a message, or just call or text. I reply within one business day."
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
      {
        key: "basic",
        name: "Basic",
        price: 80,
        summary: "Wi-Fi lockdown and guest Wi-Fi."
      },
      {
        key: "regular",
        name: "Regular",
        price: 139,
        summary: "Basic plus protection and updates for up to two computers."
      },
      {
        key: "premium",
        name: "Premium",
        price: 199,
        summary: "Regular plus phones, tablets, and smart-device security."
      }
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

    doorbell: {
      withDoorbell: 175,
      packageBundle: 145,
      installationOnly: 85
    }
  },

  faqs: {
    home: [
      {
        question: "Will you ask for my passwords?",
        answer: "No. You type in your own passwords and approve your own login prompts. I never ask for, write down, or keep them."
      },
      {
        question: "Do I need to be home?",
        answer: "Yes, someone should be there, because you’ll be entering passwords and approving security prompts. Every service is done in person at your home, so I can check everything on your actual devices."
      },
      {
        question: "How long does a visit take?",
        answer: "It depends on the package and how many devices you have. I’ll give you an estimate when you book, and I’ll tell you before I start if something will take longer."
      },
      {
        question: "Which devices do you work on?",
        answer: "Windows and Mac computers, Linux computers, iPhones and iPads, Android phones and tablets, routers, and common smart devices like cameras, doorbells, and TVs."
      },
      {
        question: "What if something stops working after your visit?",
        answer: "Call or text me. I record your original settings before making changes, so anything can be reversed or adjusted. Questions about the work within 14 days are free."
      },
      {
        question: "Can you make me completely safe from hackers and scams?",
        answer: "No one can promise that. What I can do is close the common doors criminals use, turn on the protections you should already have, and teach you how to spot scams. You stay safer, and you know what to watch for."
      },
      {
        question: "What happens to my personal information?",
        answer: "I keep it confidential. I don’t browse your personal files, photos, or messages beyond what the work requires, and I don’t copy or keep them."
      },
      {
        question: "How do I pay?",
        answer: "Cash, check, Zelle, or card. Payment is due when the work is finished, and you’ll know the price before I start."
      },
      {
        question: "What if I need to reschedule or cancel?",
        answer: "No problem. You can reschedule or cancel for free with at least 24 hours’ notice. Just call or text me."
      },
      {
        question: "Where do you work?",
        answer: "Lincoln, CA and nearby Placer County. There’s a $10 travel fee for homes 10 or more miles from Lincoln. Not sure if I cover your address? Call or text me and I’ll tell you."
      },
      {
        question: "What if I think I’ve already been hacked or scammed?",
        answer: "Call me and I can check for common warning signs and secure your accounts. If money was taken or your identity was used, contact your bank right away and report it at ReportFraud.ftc.gov."
      }
    ],

    senior: [
      {
        question: "Do you explain things slowly and clearly?",
        answer: "Yes. I use plain language and can leave you with a simple checklist."
      },
      {
        question: "Will you need my passwords?",
        answer: "No. You enter your own passwords and keep control of your accounts."
      }
    ],

    homeTech: [
      {
        question: "What devices do you work with?",
        answer: "Windows, Mac, Linux, iPhone, iPad, Android, routers, and many smart-home devices."
      },
      {
        question: "Do you need my passwords?",
        answer: "No. You type your own passwords and approve security prompts."
      }
    ],

    doorbell: [
      {
        question: "Battery or wired?",
        answer: "If you do not have working doorbell wiring, a battery model is usually the way to go. I check the setup before we start."
      },
      {
        question: "Do I need a Ring subscription?",
        answer: "Recording and some features require a separate Ring subscription. You choose it and pay Ring directly."
      },
      {
        question: "Do I need to be home?",
        answer: "Yes. Someone should be there so you can enter your own passwords and approve security prompts."
      }
    ]
  },

  testimonials: {
    source: "Google Sheets (existing public website feed)",
    managedItems: []
  }
};
