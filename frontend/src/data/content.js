// Montage Events — all content in one place
export const PHONE = "60133446521";
export const PHONE_DISPLAY = "+60 13-344 6521";
export const EMAIL = "jojo@montageevents.my";
export const INSTAGRAM = "https://www.instagram.com/montage.event.management";
export const INSTAGRAM_HANDLE = "@montage.event.management";
export const ADDRESS = "No. 15-A, Jalan Panglima Hitam Q 35/Q, Alam Impian, Seksyen 35, 40470 Shah Alam, Selangor";
export const OWNER = "Mr. Jo";

export const waLink = (msg) =>
  `https://wa.me/${PHONE}?text=${encodeURIComponent(msg)}`;

const IMG = "/img"; // optimised + cached by /functions/img
const R2 = "https://pub-b849c3b830534eeea60b6844defeeb9f.r2.dev/images";

// ─────────────────────────────────────────────────────────────
// HERO SLIDESHOW
// ─────────────────────────────────────────────────────────────
export const heroSlides = [
  `${IMG}/Hero/TVA_7542.jpg`,
  `${IMG}/Hero/photo_6332483980497719292_y.jpg`,
  `${IMG}/Hero/photo_6332483980497719305_y.jpg`,
];

// ─────────────────────────────────────────────────────────────
// SERVICES
// ─────────────────────────────────────────────────────────────
export const services = [
  {
    key: "bar",
    no: "01",
    title: "Bar & Beverages",
    short: "Portable bar, customised cocktails, and mocktails crafted for every crowd.",
    accent: "red",
    subtitle:
      "Portable bar setups with customised cocktails and mocktails crafted for every crowd — from corporate dinners to birthday blowouts.",
    heroBg: `${IMG}/Bar%20%26%20Beverages/photo_6316472874990421557_y.jpg`,
    photos: [
      { src: `${IMG}/Bar%20%26%20Beverages/photo_6316472874990421557_y.jpg`, caption: "Bar Setup" },
      { src: `${IMG}/Bar%20%26%20Beverages/photo_6316472874990421486_y.jpg`, caption: "Cocktail Station" },
      { src: `${IMG}/Bar%20%26%20Beverages/photo_6316472874990421563_y.jpg`, caption: "Bar in Action" },
      { src: `${IMG}/Bar%20%26%20Beverages/photo_6332483980497719287_y.jpg`, caption: "Beverages" },
      { src: `${IMG}/Bar%20%26%20Beverages/IMG_20260529_232814_986.jpg`, caption: "Mocktail Bar" },
    ],
    videos: [
      `${R2}/Bar%20%26%20Beverages/VID-20260106-WA0080.mp4`,
      `${R2}/Bar%20%26%20Beverages/VID_20260114_153406_963.mp4`,
      `${R2}/Bar%20%26%20Beverages/VID_20250709_065904_343.mp4`,
    ],
    details: [
      { label: "Bar Type", value: "Portable freestanding bar" },
      { label: "Cocktails", value: "Custom signature menu" },
      { label: "Mocktails", value: "Up to 4–5 varieties" },
      { label: "Best For", value: "Weddings, corporate dinners, private parties" },
    ],
  },
  {
    key: "sound",
    no: "02",
    title: "Sound & Lighting",
    short: "Clear audio, punchy bass, LED washes, moving lights, and neon atmosphere tuned for the crowd.",
    accent: "yellow",
    subtitle:
      "Clear audio, punchy bass, LED washes, moving lights, and neon atmosphere — professional sound and lighting tuned for your crowd.",
    heroBg: `${IMG}/Sound%20%26%20Lighting/photo_6332483980497719307_y.jpg`,
    photos: [
      { src: `${IMG}/Sound%20%26%20Lighting/photo_6329969337275453838_x.jpg`, caption: "Stage Lighting" },
      { src: `${IMG}/Sound%20%26%20Lighting/photo_6329969337275453840_y.jpg`, caption: "LED Wash Setup" },
      { src: `${IMG}/Sound%20%26%20Lighting/photo_6332483980497719307_y.jpg`, caption: "Live Sound Setup" },
    ],
    videos: [
      `${R2}/Sound%20%26%20Lighting/document_6064284532490639690.mp4`,
      `${R2}/Sound%20%26%20Lighting/document_6332483980037726245.mp4`,
    ],
    details: [
      { label: "Audio", value: "PA system, subwoofers, monitor speakers" },
      { label: "Lighting", value: "LED wash, moving heads, neon strobes" },
      { label: "DJ", value: "Optional DJ package available" },
      { label: "Best For", value: "All event types" },
    ],
  },
  {
    key: "photo",
    no: "03",
    title: "360\u00b0 Photobooth",
    short: "360 camera platform with slow-mo videos and instant share links for every guest.",
    accent: "lime",
    subtitle:
      "Guests step on the platform, the arm spins, and walk away with a slow-motion video — instant share links, custom overlays, and classic photobooth prints for every table.",
    heroBg: `${IMG}/360%20Photobooth/photo_6316472874990421415_y.jpg`,
    photos: [
      { src: `${IMG}/360%20Photobooth/photo_6316472874990421415_y.jpg`, caption: "360 Camera Platforms" },
      { src: `${IMG}/360%20Photobooth/photo_6316472874990421466_y.jpg`, caption: "360 Camera Platforms" },
      { src: `${IMG}/360%20Photobooth/photo_6329969337275453826_y.jpg`, caption: "Photobooth Sesh" },
      { src: `${IMG}/360%20Photobooth/photo_6329969337275453827_y.jpg`, caption: "Photobooth Sesh" },
    ],
    videos: [
      `${R2}/360%20Photobooth/VID-20260318-WA0140.mp4`,
      `${R2}/360%20Photobooth/VID-20260224-WA0146.mp4`,
    ],
    details: [
      { label: "360\u00b0 Booth", value: "Slow-mo video, instant share link" },
      { label: "Photobooth", value: "Printed strips & digital copies" },
      { label: "Props", value: "Full prop kit included" },
      { label: "Best For", value: "Birthdays, weddings, campus nights" },
    ],
  },
  {
    key: "videography",
    no: "04",
    title: "Video & Photography",
    short: "Professional event videography, highlight reels, and on-the-night photography.",
    accent: "orange",
    subtitle:
      "Professional event coverage — cinematic highlight videos, candid photography, drone shots, and same-day social media edits to make your event live online before guests leave.",
    heroBg: `${IMG}/Event%20Vibes/TVA_7534.jpg`,
    photos: [
      { src: `${IMG}/Event%20Vibes/TVA_7534.jpg`, caption: "Event Coverage" },
      { src: `${IMG}/Event%20Vibes/TVA_7559.jpg`, caption: "Candid Photography" },
      { src: `${IMG}/Event%20Vibes/TVA_7560.jpg`, caption: "Stage Coverage" },
      { src: `${IMG}/Event%20Vibes/TVA_7582.jpg`, caption: "Cinematic Highlight" },
    ],
    videos: [],
    details: [
      { label: "Videography", value: "Multi-cam coverage, 4K edit" },
      { label: "Photography", value: "Editorial-style stills, fast turnaround" },
      { label: "Drone", value: "Aerial shots available on request" },
      { label: "Best For", value: "Weddings, corporate, brand events" },
    ],
  },
  {
    key: "games",
    no: "05",
    title: "Game Corners",
    short: "Claw machines, arcade games, game stalls, and digital game stalls that keep guests moving.",
    accent: "cyan",
    subtitle:
      "Claw machines, arcade cabinets, physical game stalls, and digital game stalls — a full play area that keeps guests energised between music moments.",
    heroBg: `${IMG}/Game%20Corners/photo_6321049192712835026_y.jpg`,
    photos: [
      { src: `${IMG}/Game%20Corners/photo_6321049192712835026_y.jpg`, caption: "Game Corner" },
      { src: `${IMG}/Game%20Corners/photo_6332483980497719283_y.jpg`, caption: "Racing Simulator" },
      { src: `${IMG}/Game%20Corners/photo_6332483980497719285_y.jpg`, caption: "Arcade Games" },
      { src: `${IMG}/Game%20Corners/photo_6316472874990421470_y.jpg`, caption: "Inflatable Games" },
    ],
    videos: [],
    details: [
      { label: "Arcade", value: "Classic & modern game cabinets" },
      { label: "Claw Machine", value: "Prize-filled, crowd favourite" },
      { label: "Digital", value: "Touchscreen & VR options" },
      { label: "Best For", value: "Corporate events, campus parties" },
    ],
  },
  {
    key: "entertainers",
    no: "06",
    title: "Entertainers",
    short: "Clowns, magicians, and mascots that bring extra character to any celebration.",
    accent: "blue",
    subtitle:
      "Live entertainment that works the room — clowns, magicians, and mascots bring personality, laughs, and unforgettable moments to any celebration.",
    heroBg: `${IMG}/Entertainers/photo_6321049192712835034_w.jpg`,
    photos: [
      { src: `${IMG}/Entertainers/photo_6329969337275453823_y.jpg`, caption: "Family Entertainment" },
      { src: `${IMG}/Entertainers/photo_6321049192712835034_w.jpg`, caption: "Carnival Activities" },
      { src: `${IMG}/Entertainers/photo_6329969337275453834_y.jpg`, caption: "Entertainer Moment" },
      { src: `${IMG}/Entertainers/photo_6321279321351762848_y.jpg`, caption: "Mascot Entertainment" },
      { src: `${IMG}/Entertainers/photo_6332483980497719266_y.jpg`, caption: "Live Character" },
    ],
    videos: [],
    details: [
      { label: "Clown", value: "Balloon art, face painting, slapstick" },
      { label: "Magician", value: "Close-up & stage magic shows" },
      { label: "Mascot", value: "Custom character suits available" },
      { label: "Best For", value: "Children\'s parties, family events" },
    ],
  },
  {
    key: "planning",
    no: "07",
    title: "Event Planning",
    short: "Tell Montage the date, crowd size, and theme. They help shape the setup around your event.",
    accent: "pink",
    subtitle:
      "Tell Montage your date, crowd size, and theme. They shape the full setup — from layout and logistics to atmosphere and entertainment — around your vision.",
    heroBg: `${IMG}/Event%20Planning/photo_6330141780212388534_y.jpg`,
    photos: [
      { src: `${IMG}/Event%20Planning/photo_6330141780212388534_y.jpg`, caption: "Event Coordination" },
      { src: `${IMG}/Event%20Planning/photo_6330141780212388544_y.jpg`, caption: "Setup Day" },
      { src: `${IMG}/Event%20Planning/photo_6332483980497719292_y.jpg`, caption: "Full Event Package" },
      { src: `${IMG}/Event%20Planning/photo_6332483980497719293_y.jpg`, caption: "Guest Experience" },
    ],
    videos: [],
    details: [
      { label: "Consultation", value: "Free WhatsApp planning session" },
      { label: "Setup", value: "Full crew on event day" },
      { label: "Packages", value: "Modular — pick what you need" },
      { label: "Best For", value: "Any event, any size" },
    ],
  },
  {
    key: "smokegrill",
    no: "08",
    title: "Smoke & Grill",
    short: "Live BBQ stations and premium shisha setups that turn any gathering into a feast.",
    accent: "orange",
    subtitle:
      "Sizzling live BBQ stations loaded with marinated meats and seafood, paired with a curated shisha lounge — the perfect combo to keep your guests fed, relaxed, and coming back for more.",
    heroBg: null,
    waOverride: "601139054210",
    instagramOverride: null,
    photos: [
      { src: null, caption: "Live BBQ Station" },
      { src: null, caption: "Shisha Lounge Setup" },
      { src: null, caption: "Grilled Spread" },
      { src: null, caption: "Premium Shisha" },
    ],
    videos: [],
    details: [
      { label: "BBQ", value: "Live grill, marinated meats & seafood" },
      { label: "Shisha", value: "Premium flavours, multiple setups" },
      { label: "Setup", value: "Full crew, charcoal & equipment included" },
      { label: "Best For", value: "Corporate nights, private parties, weddings" },
    ],
  },
];

// ─────────────────────────────────────────────────────────────
// EXPERIENCE ZONE (bento grid on homepage)
// ─────────────────────────────────────────────────────────────
export const experience = [
  { src: `${IMG}/Experience%20Zone/ArcadeGame.jpg`, title: "Arcade Games", caption: "Retro competition and easy crowd energy.", large: true },
  { src: `${IMG}/Experience%20Zone/360%20Photobooth.jpg`, title: "Photobooth", caption: "Instant keepsakes for every table." },
  { src: `${IMG}/Experience%20Zone/Racing%20Simulator.jpg`, title: "Racing Simulator", caption: "Fast laps for competitive guests." },
  { src: `${IMG}/Experience%20Zone/Portable%20Bar%20Setup.jpg`, title: "Portable Bar Setup", caption: "Bartenders, cocktails, and beverage stations." },
  { src: `${IMG}/Experience%20Zone/Claw%20Machine.jpg`, title: "Kids Entertainment", caption: "Clowns, magicians, mascots, and inflatables." },
  { src: `${IMG}/Game%20Corners/photo_6332483980497719285_y.jpg`, title: "Full Game Zone", caption: "A play area between music moments." },
];

// ─────────────────────────────────────────────────────────────
// GALLERY
// ─────────────────────────────────────────────────────────────
export const galleryVideos = [
  {
    src: `${R2}/Event%20Vibes/IMG_2924.MP4`,
    poster: `${IMG}/Event%20Vibes/TVA_7534.jpg`,
  },
  {
    src: `${R2}/Event%20Vibes/IMG_3625.MP4`,
    poster: `${IMG}/Event%20Vibes/TVA_7559.jpg`,
  },
  {
    src: `${R2}/Event%20Vibes/document_6332483980037726236.mp4`,
    poster: `${IMG}/Event%20Vibes/TVA_7582.jpg`,
  },
  {
    src: `${R2}/Event%20Vibes/document_6332483980037726237.mp4`,
    poster: `${IMG}/Event%20Vibes/photo_6332483980497719305_y.jpg`,
  },
  {
    src: `${R2}/Event%20Vibes/document_6332483980037726241.mp4`,
    poster: `${IMG}/Event%20Vibes/photo_6330141780212388571_y.jpg`,
  },
];

export const galleryPhotos = [
  `${IMG}/Event%20Vibes/TVA_7534.jpg`,
  `${IMG}/Event%20Vibes/TVA_7559.jpg`,
  `${IMG}/Event%20Vibes/TVA_7560.jpg`,
  `${IMG}/Event%20Vibes/TVA_7582.jpg`,
  `${IMG}/Event%20Vibes/photo_6332483980497719305_y.jpg`,
  `${IMG}/Event%20Vibes/photo_6332483980497719307_y.jpg`,
  `${IMG}/Event%20Vibes/photo_6332483980497719293_y.jpg`,
  `${IMG}/Event%20Vibes/photo_6332483980497719292_y.jpg`,
  `${IMG}/Event%20Vibes/photo_6332483980497719263_y.jpg`,
  `${IMG}/Event%20Vibes/photo_6330141780212388571_y.jpg`,
  `${IMG}/Event%20Vibes/photo_6330141780212388560_y.jpg`,
  `${IMG}/Event%20Vibes/photo_6330141780212388548_y.jpg`,
  `${IMG}/Event%20Vibes/photo_6330141780212388539_y.jpg`,
  `${IMG}/Event%20Vibes/photo_6321279321351762848_y.jpg`,
  `${IMG}/Event%20Vibes/photo_6321049192712835004_w.jpg`,
  `${IMG}/Event%20Vibes/photo_6316472874990421540_y.jpg`,
  `${IMG}/Event%20Vibes/photo_6316472874990421427_y.jpg`,
];

// ─────────────────────────────────────────────────────────────
// CLIENT LOGOS
// ─────────────────────────────────────────────────────────────
const LOGO_BASE = `${IMG}/logos`; // resized + cached through /img (the raw R2 originals were large and slow on first load)

export const clientLogos = [
  { name: "DoubleTree by Hilton KL", file: "doubletree.png" },
  { name: "DoubleTree Penang", file: "doubletree-penang.png" },
  { name: "DoubleTree Melaka", file: "doubletree-melaka.png" },
  { name: "Petaling Jaya Hilton", file: "hilton-petaling-jaya.jpg" },
  { name: "Sheraton Petaling Jaya", file: "sheraton-petaling-jaya.png" },
  { name: "W Hotel Kuala Lumpur", file: "w-kuala-lumpur.jpg" },
  { name: "InterContinental KL", file: "intercontinental-kl.png" },
  { name: "Four Seasons KL", file: "four-seasons-kl.png" },
  { name: "Pavilion Hotel KL", file: "pavilion-hotel-kl.png" },
  { name: "Sofitel Damansara", file: "sofitel-damansara.png" },
  { name: "Putrajaya Marriott Hotel", file: "putrajaya-marriott.png" },
  { name: "Triangle Worldwide", file: "triangle-worldwide.png" },
  { name: "World Asia Group", file: "world-asia-group.png" },
  { name: "Haskell Company", file: "haskell.png" },
  { name: "Stella Maris", file: "stella-maris.png" },
  { name: "IJM Company", file: "ijm-company.png" },
  { name: "IGT Solutions", file: "igt-solutions.png" },
  { name: "Turkish Cargo", file: "turkish-cargo.png" },
  { name: "Turkish Airlines", file: "turkish_airlines.png" },
  { name: "Emperor Group", file: "emperor-shipping.jpg" },
  { name: "BSV Malaysia", file: "bsv-malaysia.png" },
  { name: "Ericsson Malaysia", file: "ericsson.jpg" },
  { name: "UMW Toyota", file: "umw-toyota.png" },
  { name: "Kota Permai Golf & Country Club", file: "kota-permai.png" },
  { name: "Mazda Malaysia", file: "mazda-malaysia.png" },
  { name: "Sentosa Medical Centre", file: "sentosa-medical-centre.png" },
  { name: "Krohne Malaysia", file: "krohne-malaysia.png" },
  { name: "Shell Malaysia", file: "shell-malaysia.png" },
  { name: "Sailajah Group", file: "sailajah-group.png" },
].map((c) => ({
  ...c,
  url: c.url || (c.file ? `${LOGO_BASE}/${c.file}?w=360` : null),
  srcSet: c.file ? `${LOGO_BASE}/${c.file}?w=360 360w, ${LOGO_BASE}/${c.file}?w=600 600w` : undefined,
}));

export const eventTypes = [
  "Corporate Event",
  "Wedding Event",
  "Birthday Party",
  "Private Celebration",
  "Team Building",
  "Other",
];
