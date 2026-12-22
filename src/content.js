// Every word on the site lives here. Facts only: if it cannot be checked, it is not in.

export const me = {
  name: 'Syed Afthab',
  full: 'Syed Afthab Hussain K A',
  city: 'Chennai, India',
  line: 'I research it, then I build it.',
  intro:
    'Aeronautical engineer by training. Airport ground operations, then escalations, now IT. On the side I make websites, 3D worlds, games and films, with AI as my crew.',
  email: 'afthab@wesortsites.com',
  links: [
    ['LinkedIn', 'https://www.linkedin.com/in/syedafthabhussainka'],
    ['GitHub', 'https://github.com/Afthab-IN'],
    ['YouTube', 'https://www.youtube.com/@Afthab6e'],
    ['We Sort Sites', 'https://wesortsites.com'],
    ['Instagram (studio)', 'https://www.instagram.com/wesortsites/'],
  ],
};

export const chapters = [
  {
    id: 'hangar', stand: 'Stand 1', place: 'The hangar', when: '2018 to 2022',
    title: 'First, how it flies.',
    role: 'B.E. Aeronautical Engineering, Apollo Engineering College',
    text: 'Four years on aerodynamics, structures and engines. I left knowing why an aircraft stays up, and as the college chess champion.',
    facts: ['Grade 7.5 GPA', 'Intern, subject matter expert at FreeCo, 2021 to 2022'],
  },
  {
    id: 'gate', stand: 'Stand 2', place: 'The gate', when: '2022 to 2024',
    title: 'Then, how it leaves on time.',
    role: 'Officer, Airport Operations and Customer Service, IndiGo',
    text: 'Chennai airport. Check-in and travel documents at the counter, then arrivals, departures and fuelling on the ramp. A departure time does not negotiate.',
    facts: ['Duty manager appreciation for passenger handling, 2023'],
  },
  {
    id: 'tower', stand: 'Stand 3', place: 'The tower', when: '2024 to 2026',
    title: 'Then, how to untangle it.',
    role: 'Resolution Coordinator, Groupon',
    text: 'Customer and merchant escalations: refunds, account fixes and the cases that did not fit a script.',
    facts: ['Top QA scores on the support team, 2024'],
  },
  {
    id: 'ops', stand: 'Stand 4', place: 'The engine room', when: '2026 to now',
    title: 'Now, the systems behind people.',
    role: 'Member Technical Administrator, Brilliant Care',
    text: 'IT administration for a healthcare team: the Zoho workplace, computers and phones, user support, security awareness and the training that goes with it.',
    facts: ['Zoho administration', 'Endpoint and device management'],
  },
  {
    id: 'workshop', stand: 'Stand 5', place: 'The workshop', when: 'Nights and weekends',
    title: 'And the things nobody asked for.',
    role: 'Each miniature here is a real project. Pick one up.',
    text: 'A city in 3D. A scroll from a proton to the universe. A rug that unrolls. I bring the idea, the direction, the taste and the testing. AI tools write most of the code.',
    facts: [],
  },
  {
    id: 'elsewhere', stand: 'Stand 6', place: 'Elsewhere', when: 'Off duty',
    title: 'Twelve countries, one backpack.',
    role: 'India, then eleven more across Asia',
    text: 'I plan trips the way I plan builds: research first, then go. In between: football (Ronaldo, always), chess, games, driving, films worth talking about, and a 360 camera.',
    facts: [],
  },
];

export const countries = [
  ['in', 'India'], ['vn', 'Vietnam'], ['my', 'Malaysia'], ['hk', 'Hong Kong'], ['mo', 'Macau'], ['kz', 'Kazakhstan'],
  ['lk', 'Sri Lanka'], ['th', 'Thailand'], ['la', 'Laos'], ['kh', 'Cambodia'], ['sg', 'Singapore'], ['id', 'Indonesia'],
];

export const categories = [
  ['worlds', 'Worlds and games', 'Places you can walk, orbit or play, drawn live in the browser or a game engine.'],
  ['stories', 'Scroll stories', 'Explainers where scrolling is the engine.'],
  ['web', 'Websites and brands', 'Client work, concept brands and example sites.'],
  ['tools', 'Apps and tools', 'Things that do a job.'],
  ['air', 'Aviation and engineering', 'Where the degree still shows.'],
  ['lab', 'Experiments', 'Ideas tried to see what happens.'],
  ['film', 'Film and channels', 'Video, animation and design.'],
];

const gh = (r) => `https://github.com/Afthab-IN/${r}`;
const v = (n) => `https://${n}.vercel.app`;
const pages = (n) => `https://afthab-in.github.io/${n}/`;

// [id, name, category, kind, status, one line, tech, url, repo, shot]
const rows = [
  ['chennai-live', 'Chennai, Live', 'worlds', 'Personal', 'Ongoing', 'The whole Chennai metropolitan area as one explorable 3D model.', 'Three.js, TypeScript, Python, OpenStreetMap', pages('chennai-live'), gh('chennai-live'), 'chennai-live'],
  ['marina-live', 'Marina, Live', 'worlds', 'Personal', 'Live', 'The Marina Beach corridor in 3D, from Fort St George to the lighthouse.', 'Three.js, TypeScript, OpenStreetMap, Overture', pages('marina-live'), gh('marina-live'), 'marina-live'],
  ['burj', 'Burj Khalifa', 'worlds', 'Personal', 'Live', 'Downtown Dubai with a fountain show, a facade light show and a lift ride.', 'Three.js, OpenStreetMap', pages('burj-khalifa'), gh('burj-khalifa'), 'burj'],
  ['aurora', 'Aurora', 'worlds', 'Personal', 'Live', 'A frozen lake under the northern lights. Crack the ice, shake the pines.', 'Three.js, custom shaders, WebAudio', pages('aurora'), gh('aurora'), 'aurora'],
  ['oasis', 'Oasis', 'worlds', 'Personal', 'Live', 'A desert oasis where the dunes, palms and water are all generated in code.', 'Three.js, custom shaders', pages('oasis'), gh('oasis'), 'oasis'],
  ['verdance', 'Verdance', 'worlds', 'Personal', 'Completed', 'An open world game: light six summit beacons, earn a new way to move each time.', 'Godot 4, GDScript', '', '', 'verdance'],
  ['postman', 'Chennai Postman', 'worlds', 'Personal', 'Live', 'A tiny round Chennai and a bag full of letters.', 'Three.js', v('chennai-postman-live'), '', 'postman'],
  ['throttle', 'Throttle of Three', 'worlds', 'Personal', 'Live', 'A three driver online racer with a solo mode.', 'Three.js, Supabase Realtime', v('trail-of-three'), '', 'trail'],
  ['arcsurge', 'ArcSurge', 'worlds', 'Personal', 'Prototype', 'An action combat core with rollback netcode. Not yet playable inside Unreal.', 'C++20, Unreal presentation layer', '', '', ''],
  ['hill', 'Hill Climb', 'worlds', 'Personal', 'Prototype', 'A terrain racer for Roblox over procedural hills.', 'Luau, Rojo', '', gh('hill-climb-roblox'), ''],
  ['seals', 'The Seven Seals', 'stories', 'Personal', 'Live', 'A gold-lit scroll narrative.', 'Three.js, scroll', v('the-seals-3d'), '', 'seals'],

  ['scale', 'The Scale of Everything', 'stories', 'Personal', 'Live', 'One unbroken scroll from a proton to the observable universe.', 'Canvas, sound design', v('scale-puce'), '', 'scale'],
  ['deep', 'The Deep', 'stories', 'Personal', 'Live', 'Sink to the floor of the Mariana Trench as the light and pressure change.', 'WebGL, data driven scroll', v('deep-mu-one'), '', 'deep'],
  ['deeptime', 'Deep Time', 'stories', 'Personal', 'Live', 'Four and a half billion years of Earth in one descent.', 'Canvas, scroll', v('deeptime-xi'), '', 'deeptime'],
  ['freefall', 'Free Fall', 'stories', 'Personal', 'Live', 'A jump from 39 km with speed, Mach and G on screen.', 'Canvas, physics', v('freefall-alpha'), '', 'freefall'],
  ['solar', 'The Places We Have Been', 'stories', 'Personal', 'Live', 'A sight and sound atlas of the solar system from real spacecraft material.', 'Three.js, NASA and ESA data', v('solar-system-steel-eta'), '', 'solar'],
  ['venus', 'Venera, Venus', 'stories', 'Personal', 'Live', 'Stand where the Soviet landers stood.', 'Three.js', v('venus-topaz'), '', 'venus'],
  ['titan', 'Huygens, Titan', 'stories', 'Personal', 'Live', 'Fall with the Huygens probe through an orange haze.', 'Three.js', v('titan-lime-three'), '', 'titan'],
  ['moon', 'Apollo 11, Tranquility', 'stories', 'Personal', 'Live', 'Explore the first landing site.', 'Three.js', v('moon-one-sepia'), '', 'moon'],
  ['mars', 'Perseverance, Jezero', 'stories', 'Personal', 'Live', 'Drive an ancient lake bed on Mars.', 'Three.js', v('mars-five-pi'), '', 'mars'],
  ['varkala', "Varkala '26", 'stories', 'Personal', 'Completed', 'A trip to the red cliffs told as a scroll with a live map.', 'MapLibre, Three.js', v('varkala26'), '', 'varkala'],

  ['virasat', 'Virasat Carpets', 'web', 'Client', 'Live', "A friend's hand-knotted rug gallery, opened by a rug that unrolls in 3D.", 'Vite, Three.js, GSAP', v('virasat-carpets'), '', 'virasat'],
  ['magic', 'Magic Moments Photography', 'web', 'Client', 'Live', 'A photography studio site with galleries and booking enquiries.', 'Web, responsive', v('magic-moments-photo'), '', 'magic-moments'],
  ['jathusana', 'Jathusana', 'web', 'Client', 'Live', 'A bridal artist and hair stylist: portfolio, services, enquiries.', 'Web, responsive', v('jathusana'), '', 'jathusana'],
  ['tarah', 'Makeovers by Tarah', 'web', 'Client', 'Live', 'A bridal makeup artist: portfolio, reels, booking.', 'Web, responsive', v('makeoversbytarah'), gh('makeoversbytarah'), 'tarah'],
  ['wss', 'We Sort Sites', 'web', 'Venture', 'Live', 'My web studio: what we do, what it costs, and how to check us.', 'Vite, Three.js, serverless form', 'https://wesortsites.com', '', 'wesortsites'],
  ['peda', 'Peda Lab', 'web', 'Venture', 'Live', 'A site and print kit for an Arcot makkan peda business.', 'Web, print design', v('makkan-peda'), '', 'peda-lab'],
  ['sonar', 'Sonar Mithai', 'web', 'Concept', 'Live', 'A storefront concept for a family sweet shop. Orders are not real.', 'Web', v('indian-sweet-shop-tan'), '', 'sonar-mithai'],
  ['octant', 'Octant', 'web', 'Concept', 'Live', 'A fictional Geneva watchmaker with a live movement.', 'Canvas, brand design', v('octant-sigma'), '', 'octant'],
  ['nimbus', 'Nimbus', 'web', 'Concept', 'Live', 'A launch page for a fictional levitating speaker.', 'Web, 3D', v('nimbus-olive-iota'), '', 'nimbus'],
  ['abyssal', 'Abyssal', 'web', 'Concept', 'Live', 'A brand world for a fictional fleet of research submersibles.', 'WebGL', v('abyssal-phi'), '', 'abyssal'],
  ['meridian', 'Meridian Ascent', 'web', 'Concept', 'Live', 'A fictional launch agency: hold to ignite, scroll to climb.', 'Web, motion', v('meridian-ascent'), '', 'meridian'],
  ['showup', 'ShowUp Digital', 'web', 'Concept', 'Live', 'An earlier studio idea that led to We Sort Sites.', 'Web', v('showupdigitall'), gh('showupdigitall'), 'showup'],

  ['nomadya', 'NoMadYa', 'tools', 'Personal', 'Live', 'A trip planner for several passports and currencies.', 'Next.js, AI', v('nomadya'), '', 'nomadya'],
  ['grandtour', 'The Grand Tour', 'tools', 'Personal', 'Completed', 'An interactive plan for 27 countries in 34 days on a budget. A plan, not yet a trip.', 'MapLibre, Vite', v('grand-tour-kappa'), '', 'grand-tour'],
  ['publisher', 'Lorebrook Publisher', 'tools', 'Venture', 'Private', 'Approve a week of videos once; they post to YouTube, Instagram and Facebook on schedule.', 'Node.js, GitHub Actions, platform APIs', '', '', ''],
  ['crm', 'We Sort Sites CRM', 'tools', 'Venture', 'Private', 'Leads, projects, proposals and invoices for a one person studio.', 'Next.js, TypeScript, Supabase', '', '', ''],
  ['unreel', 'Unreel', 'tools', 'Personal', 'Completed', 'A Chrome extension that takes Instagram Reels away, with friction to turn it back on.', 'Chrome extension, MV3', '', '', ''],
  ['tv', 'TV Home', 'tools', 'Personal', 'Prototype', 'A photo-led home screen and screensaver for an Android TV box.', 'Android WebView, HTML', '', '', ''],
  ['dangle', 'Desktop charms', 'tools', 'Personal', 'Completed', 'A native Mac overlay where lucky charms swing from the top of the screen. A study of an existing app.', 'Swift, AppKit', '', '', ''],
  ['notch', 'Notch reminders', 'tools', 'Personal', 'Completed', 'A character leans out of the Mac notch with a reminder. A study of an existing app.', 'Swift, AppKit', '', '', ''],
  ['expenza', 'Expenza', 'tools', 'Personal', 'Prototype', 'An expense manager interface with vaults and a mascot.', 'Web', v('expenza-app'), gh('Expenza-v3'), 'expenza'],
  ['feelwell', 'FeelWell', 'tools', 'Personal', 'On hold', 'A study and health tracker for school students.', 'Vanilla JS, local storage', '', '', 'feelwell'],

  ['cockpit', 'Glass Cockpit', 'air', 'Personal', 'Completed', 'Airliner flight instruments in one file, modelled on EASA CS-ETSO. A demonstrator, not certified.', 'JavaScript, Canvas, standards research', '', '', 'cockpit'],
  ['firstflight', 'First Flight', 'air', 'Personal', 'Completed', 'An animated guide to flying for the first time, with short follow-ups.', 'Animation, voice, research', '', '', ''],

  ['aether', 'Aether', 'lab', 'Personal', 'Live', 'A field of light that answers your cursor.', 'GPU particles', v('aether-eight-rosy'), '', 'aether'],
  ['aperture', 'Aperture', 'lab', 'Personal', 'Live', 'A million points of dust that thread into one line of focus.', 'Canvas, editorial', v('aperture-pi-one'), '', 'aperture'],
  ['million', 'Million', 'lab', 'Personal', 'Live', 'A companion motion piece on attention and scale.', 'WebGL', v('million-jet'), '', 'million'],
  ['range', 'The Range', 'lab', 'Personal', 'Live', 'Thirteen very different sites, one tool, no templates.', 'AI-built, web', v('the-range-roan'), '', 'range'],
  ['noone', 'No One Else Is Here', 'lab', 'Personal', 'Live', 'A late night interactive poem.', 'Web, interaction', v('no-one-else'), '', 'no-one-else'],
  ['spectra', 'Spectra', 'lab', 'Personal', 'Live', 'Sing into it and watch sound become light. Includes a tuner.', 'WebAudio, Canvas', v('spectra-ten-henna'), '', 'spectra'],
  ['resonant', 'Resonant', 'lab', 'Personal', 'Live', 'An instrument built around your screen refresh rate.', 'Web', v('resonant-wine'), '', 'resonant'],
  ['heft', 'Heft', 'lab', 'Personal', 'Live', 'Pull a weight against a spring and feel the motion.', 'Physics, interaction', v('heft-five'), '', 'heft'],
  ['scrollcam', 'Scroll Cinema', 'lab', 'Concept', 'Prototype', 'A product film where your scroll is the playhead. Unofficial concept.', 'Frame sequences, Canvas', '', '', 'scroll-cinema'],
  ['binary', 'Zeros and Ones', 'lab', 'Personal', 'Completed', 'A tool that redraws a photograph in binary digits.', 'Python, image matting', '', '', ''],
  ['goat', 'The GOAT Verdict', 'lab', 'Personal', 'Completed', 'Ronaldo against Messi, argued with data. I am not neutral.', 'Web, data', '', '', 'goat'],

  ['lorebrook', 'Lorebrook', 'film', 'Venture', 'Ongoing', 'Book summaries, each with its own animated art style.', 'HTML animation, ffmpeg, AI voice', 'https://www.youtube.com/@lorebrook', '', 'video-ikigai'],
  ['steeper', 'The Steeper Road', 'film', 'Personal', 'Completed', 'A football film about taking the harder path, with story shorts.', 'Animation, editing', '', '', 'video-steeper'],
  ['hike', 'The Short Hike', 'film', 'Personal', 'Completed', 'A film and Reels from a hike on Lantau, Hong Kong.', 'Phone and drone footage, editing', '', '', ''],
  ['travel', 'Travel Reels', 'film', 'Personal', 'Ongoing', 'Beat-cut edits of my own footage, including 360 camera shots.', 'Insta360, colour grading', '', '', ''],
  ['story', 'Summary films', 'film', 'Personal', 'Completed', 'Painted, paper cut-out and kinetic type takes on well known books.', 'Animation, sound', '', '', 'video-alch'],
];

export const projects = rows.map(([id, name, cat, kind, status, line, tech, url, repo, shot]) => ({
  id, name, cat, kind, status, line, tech, url, repo, shot,
}));

export const featured = [
  {
    id: 'chennai-live',
    headline: 'My city, all of it, in one tab.',
    problem: 'Maps show Chennai from above. I wanted to lean in and see it stand up: the coast, the flyovers, the temples, the airport.',
    built: 'It began as one corridor, Marina, Live. Then it grew to the whole metropolitan area, from Pulicat to Mamallapuram, with search and about 200 landmarks, streamed in tiles so a browser can hold it.',
    role: 'I set the scope and the look, chose what earns a landmark, checked it against the real city and sent it back until it felt right. AI wrote the pipeline and the renderer.',
    result: 'A public preview, still growing.',
  },
  {
    id: 'scale',
    headline: 'One scroll. Every size there is.',
    problem: 'Numbers like ten to the minus fifteen mean nothing on their own. Falling through them does.',
    built: 'A single continuous zoom from a proton through DNA, a person, the Earth and the Sun to the cosmic web, scored with ambient sound.',
    role: 'Concept, sequence, pacing and review. Built with AI.',
    result: 'Live, and the start of a family of scroll stories: The Deep, Deep Time and Free Fall.',
  },
  {
    id: 'cockpit',
    headline: 'The instruments, traced to the rulebook.',
    problem: 'Most browser cockpits are pictures of cockpits. I wanted scales and symbology that answer to a published standard.',
    built: 'Primary flight and navigation displays, ECAM, MCDU and the panels around them, in one self-contained file that runs offline.',
    role: 'The aviation background set the bar: I directed it against EASA CS-ETSO. Built with AI.',
    result: 'An engineering demonstrator. Not certified equipment, and not independently audited.',
  },
  {
    id: 'virasat',
    headline: 'A rug shop that unrolls in front of you.',
    problem: 'A third generation Kashmiri carpet maker sells and repairs rugs in Chennai. A plain catalogue would flatten work made knot by knot.',
    built: 'A rug unrolls in 3D, then each part of the shop gets its own natural dye colour, joined by woven borders. WhatsApp is one tap away.',
    role: 'For my friend Sami Meer. I chose the direction, gathered the material with permission and approved every section. Built with AI.',
    result: 'Live.',
  },
  {
    id: 'verdance',
    headline: 'A game where the view is the reward.',
    problem: 'Could I ship a complete 3D world on a laptop that cannot run the big engines?',
    built: 'Seven biomes of generated terrain, day and night, and six beacons on six summits. Each one returns an ability: sprint, then glide, then a sunset ending.',
    role: 'I asked for a real game, defined what was fun and reported what broke. AI wrote the code.',
    result: 'Complete. An automated playtest finishes it in about twenty minutes.',
  },
  {
    id: 'lorebrook',
    headline: 'A channel that runs on my approval.',
    problem: 'Posting daily to three platforms eats the time that should go into the videos.',
    built: 'Each book gets its own animated style and music. A studio page lets me approve a week at once, and a cloud runner publishes on schedule. Nothing goes out without that click.',
    role: 'Format, art direction, review and publishing decisions. Production tools built with AI.',
    result: 'New and ongoing on YouTube, Instagram and Facebook.',
  },
];

export const capabilities = [
  ['Direct', 'Creative direction, concept, visual taste, storytelling, product thinking, feedback that gets specific.'],
  ['Build with AI', 'Claude and ChatGPT for code, imagery and drafts. I brief, test, reject and approve.'],
  ['Web and 3D', 'Three.js, WebGL, React, Next.js, Vite, TypeScript, Supabase, Vercel, GitHub Pages, MapLibre, Godot.'],
  ['IT operations', 'Zoho One administration, endpoint and mobile device management, Apple Business, onboarding and user support.'],
  ['Security awareness', 'Staff training and authorised phishing simulations.'],
  ['Film', 'Beat-cut editing, colour grading, animation, 360 reframing, thumbnails and channel design.'],
  ['People', 'Front line customer service, escalations, operations under a clock.'],
];

export const certificates = ['AVSEC', 'Dangerous Goods (DGR)', 'AOCS', 'Ramp Safety', 'International Travel Documents', 'Passenger Handling Verbiage'];

export const ventures = [
  ['We Sort Sites', 'A one person web studio for small businesses: fixed price in writing, no lock-in, and you own the site.', 'https://wesortsites.com', 'Open'],
  ['Lorebrook', 'Book summaries as short films, on YouTube, Instagram and Facebook.', 'https://www.youtube.com/@lorebrook', 'New'],
  ['Peda Lab', 'Makkan peda, the Arcot sweet, started with a friend.', 'https://makkan-peda.vercel.app', 'Side venture'],
];
