export type ChecklistItem = {
  id: string;
  group: string;
  title: string;
  detail: string;
};

export type Checklist = {
  id: string;
  title: string;
  intro: string;
  serviceSlug: string;
  serviceName: string;
  items: ChecklistItem[];
};

export const checklists: Checklist[] = [
  {
    id: "new-office-it",
    title: "New Office IT Setup",
    intro:
      "Opening or moving into an office? Tick what is already in place and see what still needs sorting before your team sits down to work.",
    serviceSlug: "networks-cctv",
    serviceName: "Networks & CCTV",
    items: [
      { id: "internet", group: "Connectivity", title: "Internet connection installed and tested", detail: "The line is live, the speed matches what you pay for, and it reaches the rooms where people work." },
      { id: "wifi", group: "Connectivity", title: "Wi-Fi coverage in every work area", detail: "No dead zones in meeting rooms, stores or corners — access points are positioned, not just plugged in where convenient." },
      { id: "cabling", group: "Connectivity", title: "Network points and cabling where desks are", detail: "Desks, printers and cameras have proper cable points instead of long loose cables across the floor." },
      { id: "switch", group: "Connectivity", title: "Router and switch labelled and tidy", detail: "Cables are labelled at both ends, so a fault can be found in minutes instead of hours." },
      { id: "email", group: "Systems", title: "Business email on your own domain", detail: "Staff use addresses like name@yourcompany.com, set up on their phones and computers." },
      { id: "files", group: "Systems", title: "Shared file storage with access control", detail: "Company files live in one organised place, and only the right people can open sensitive folders." },
      { id: "backup", group: "Systems", title: "Automatic backup running", detail: "Important files back up automatically, and someone has checked that a restore actually works." },
      { id: "printer", group: "Equipment", title: "Printer and scanner working for everyone", detail: "Every computer that needs printing or scanning can do it without calling for help." },
      { id: "cctv", group: "Equipment", title: "CCTV covering entrances and key areas", detail: "Cameras cover doors, cash points and stores, and recordings can be viewed when needed." },
      { id: "power", group: "Equipment", title: "Power protection for key equipment", detail: "Router, switch, recorder and server sit on a UPS or surge protection, so a power cut does not take everything down." },
    ],
  },
  {
    id: "website-launch",
    title: "Website Launch",
    intro:
      "Before you share your website with customers, check the basics that decide whether visitors trust you and can actually contact you.",
    serviceSlug: "websites",
    serviceName: "Websites",
    items: [
      { id: "domain", group: "Foundation", title: "Domain name registered in your name", detail: "Your company owns the domain, and you know where it is registered and when it renews." },
      { id: "hosting", group: "Foundation", title: "Reliable hosting set up", detail: "The site loads quickly for visitors in Oman and does not go down when a few people visit at once." },
      { id: "ssl", group: "Foundation", title: "SSL certificate active (padlock in browser)", detail: "The address starts with https and browsers show the site as secure, not as a warning." },
      { id: "mobile", group: "Visitor experience", title: "Works properly on mobile phones", detail: "Text is readable, buttons are easy to tap, and nothing overlaps on a small screen." },
      { id: "speed", group: "Visitor experience", title: "Pages load fast on mobile data", detail: "Images are sized properly, so the homepage opens in a few seconds, not half a minute." },
      { id: "contact", group: "Visitor experience", title: "Contact details and WhatsApp easy to find", detail: "Phone, WhatsApp and location are visible without hunting, and every link actually works." },
      { id: "content", group: "Content", title: "Services, photos and prices policy are clear", detail: "A first-time visitor can tell what you offer, where you work, and how to get a quote." },
      { id: "seo", group: "Content", title: "Basic search setup done", detail: "Page titles and descriptions are written, and the site is submitted so Google can find it." },
      { id: "analytics", group: "After launch", title: "Visitor tracking connected", detail: "You can see how many people visit, which pages they read, and where enquiries come from." },
      { id: "updates", group: "After launch", title: "Backups and updates planned", detail: "Someone is responsible for backups, security updates and small content changes after launch." },
    ],
  },
  {
    id: "cctv-network",
    title: "CCTV & Network",
    intro:
      "Cameras and Wi-Fi that were installed once and never checked again often fail exactly when you need them. Walk through this list at your premises.",
    serviceSlug: "networks-cctv",
    serviceName: "Networks & CCTV",
    items: [
      { id: "positions", group: "Cameras", title: "Cameras cover entrances and cash points", detail: "Faces are visible at doors and counters, not just the tops of heads from a high corner." },
      { id: "blind-spots", group: "Cameras", title: "No blind spots in stores and parking", detail: "Walk the premises and check every area a person could enter without being recorded." },
      { id: "recording", group: "Cameras", title: "Recordings kept long enough and playable", detail: "You know how many days of footage are stored, and old recordings actually play back." },
      { id: "remote", group: "Cameras", title: "Remote viewing works on your phone", detail: "You can open the camera app away from the premises and see live and recorded video." },
      { id: "passwords", group: "Security", title: "Default passwords changed", detail: "Cameras, recorder and router no longer use the factory passwords printed in the manual." },
      { id: "guest-wifi", group: "Security", title: "Guest Wi-Fi separate from office network", detail: "Visitors get internet without reaching your computers, files or camera system." },
      { id: "dead-zones", group: "Network", title: "Wi-Fi reaches every work area", detail: "No room where staff keep losing connection or move closer to the router to work." },
      { id: "cables", group: "Network", title: "Cables labelled and protected", detail: "Network and camera cables are labelled, clipped and not crushed under doors or furniture." },
      { id: "ups", group: "Network", title: "Recorder and network on backup power", detail: "A short power cut does not stop recording or take the whole network offline." },
      { id: "check", group: "Network", title: "Someone checks the system regularly", detail: "A named person confirms monthly that all cameras record and the time/date is correct." },
    ],
  },
  {
    id: "computer-data-safety",
    title: "Computer & Data Safety",
    intro:
      "Most small businesses lose data through ordinary problems — a failed disk, a clicked email, an ex-employee's login — not dramatic hacking. Check the basics.",
    serviceSlug: "repairs-support",
    serviceName: "Repairs & Support",
    items: [
      { id: "backup", group: "Backups", title: "Automatic backup of important files", detail: "Invoices, accounts and documents back up without anyone remembering to copy them." },
      { id: "restore", group: "Backups", title: "Restore tested at least once", detail: "You have opened a backed-up file to prove the backup is real, not just a green tick." },
      { id: "updates", group: "Devices", title: "Windows and apps kept updated", detail: "Computers install security updates instead of postponing them for months." },
      { id: "antivirus", group: "Devices", title: "Antivirus active on every computer", detail: "Protection is installed, switched on and not expired on any machine." },
      { id: "lock", group: "Devices", title: "Screens lock automatically", detail: "An unattended computer locks itself, so customers and visitors cannot use it." },
      { id: "passwords", group: "Accounts", title: "Strong, unique passwords for key accounts", detail: "Email, banking and admin accounts do not share one simple password everywhere." },
      { id: "two-factor", group: "Accounts", title: "Two-step verification on email and banking", detail: "A code on your phone is needed as well as the password for your most important accounts." },
      { id: "access", group: "Accounts", title: "Staff only access what their job needs", detail: "Accounts files, salary data and admin settings are limited to the people who need them." },
      { id: "leavers", group: "Accounts", title: "Old staff access removed", detail: "People who left no longer have working logins, email or remote access." },
      { id: "phishing", group: "People", title: "Staff know how to spot suspicious email", detail: "Your team knows to check sender addresses and never share passwords or codes by email or WhatsApp." },
    ],
  },
  {
    id: "monthly-maintenance",
    title: "Monthly IT Maintenance",
    intro:
      "Thirty minutes once a month prevents most surprise breakdowns. Tick what was checked this month — anything unticked is next month's problem arriving early.",
    serviceSlug: "maintenance",
    serviceName: "Maintenance",
    items: [
      { id: "backup", group: "Data", title: "Backup completed and spot-checked", detail: "Last backup date is recent, and one file was restored or opened to prove it works." },
      { id: "disk", group: "Data", title: "Disk space healthy on computers and server", detail: "No machine is nearly full, which slows everything and can stop backups and email." },
      { id: "updates", group: "Systems", title: "Security updates installed", detail: "Computers, website and server software are patched, with restarts done outside busy hours." },
      { id: "antivirus", group: "Systems", title: "Antivirus scans clean and licences valid", detail: "Scans ran, nothing is quarantined and waiting, and protection has not expired." },
      { id: "website", group: "Website", title: "Website opens and contact routes work", detail: "Homepage, quote/contact form and WhatsApp link were tested like a customer would use them." },
      { id: "expiry", group: "Website", title: "Domain, hosting and SSL renewal dates known", detail: "Nothing expires this month without a renewal already arranged." },
      { id: "cctv", group: "Premises", title: "All cameras recording, playback checked", detail: "Every camera shows a live picture, recordings play back, and date/time is correct." },
      { id: "network", group: "Premises", title: "Wi-Fi and network complaints reviewed", detail: "Repeated slow spots or dropouts are noted and fixed, not just lived with." },
      { id: "access", group: "People", title: "User access reviewed", detail: "New staff have the access they need; leavers and changed roles have been updated." },
      { id: "licences", group: "People", title: "Software licences and subscriptions reviewed", detail: "Accounting, email and other subscriptions are active, and unused ones are cancelled." },
    ],
  },
];
