// Every word on the site lives here. Facts only: if it cannot be checked, it is not in.

// the public address of the site. Change this one line when a domain of my own is set up:
// the build then writes the CNAME file, share links, sitemap and canonical tags to match.
export const SITE = 'https://afthab-in.github.io';
// privacy friendly visitor counts (GoatCounter). Empty means nothing loads; put the account code here to turn it on.
export const ANALYTICS = '';

export const me = {
  name: 'Syed Afthab',
  full: 'Syed Afthab Hussain K A',
  city: 'Chennai, India',
  line: 'I research it, then I build it.',
  role: 'Creative technologist and IT administrator',
  intro:
    'Creative technologist and IT administrator. Aeronautical engineer by training, then airport operations and escalations, now IT. I take ideas from research to launch: websites, 3D worlds, games and films, built with AI-assisted development.',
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
    text: 'A city in 3D. A scroll from a proton to the universe. A rug that unrolls. I lead each one from idea to launch: research, design, AI-assisted development, testing and release.',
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

// In the order I first went. Stories are from my own photos and their GPS; no dates, on purpose.
// [code, name, story, stops, [lat, lon] for the map]
export const countries = [
  ['in', 'India', 'More than twenty trips around the south, from the misty hills to the last tip of the country.', 'Kolli Hills · Yelagiri · Jog Falls · Kanyakumari · Pondicherry · Tiruvannamalai', [13.08, 80.27]],
  ['vn', 'Vietnam', 'My first trip abroad. North to south in one go.', 'Hanoi · Ha Long Bay · Ninh Binh · Da Nang · Hoi An · Saigon', [15.88, 108.33]],
  ['my', 'Malaysia', 'Three visits, and the last stop of the overland loop.', 'Kuala Lumpur · Melaka · Genting · Putrajaya · Batu Caves', [3.14, 101.69]],
  ['hk', 'Hong Kong', 'The harbour at night, then a hike on Lantau that became a short film.', 'Avenue of Stars · Lantau', [22.3, 114.17]],
  ['mo', 'Macau', 'A day trip across the water from Hong Kong.', '', [22.19, 113.54]],
  ['kz', 'Kazakhstan', 'Winter in Central Asia: a red canyon, a frozen lake and a glacier.', 'Almaty · Charyn Canyon · Kolsai Lakes', [43.24, 76.95]],
  ['lk', 'Sri Lanka', 'Twenty-one hours on a layover, spent out in the city.', 'Colombo · Port City', [6.93, 79.85]],
  ['th', 'Thailand', 'Bangkok and Pattaya, then north by night train and on to the Laos border.', 'Bangkok · Pattaya · Chiang Mai · Chiang Khong', [13.75, 100.5]],
  ['la', 'Laos', 'In over the Friendship Bridge, a sleeper bus to Luang Prabang, then the fast train south.', 'Huay Xai · Luang Prabang · Kuang Si · Vang Vieng · Vientiane', [19.89, 102.13]],
  ['kh', 'Cambodia', 'Reached overland from Laos without a single flight. Angkor Wat at sunrise.', 'Siem Reap · Angkor Wat · Bayon', [13.41, 103.87]],
  ['sg', 'Singapore', 'Four days, starting with the Changi waterfall that turned out to be a screen.', 'Changi · Marina Bay', [1.29, 103.85]],
  ['id', 'Indonesia', 'Bali, and a boat out to the Gili Islands.', 'Uluwatu · Mount Batur · Nusa Penida · Gili Islands', [-8.4, 115.19]],
];

// the overland loop through Thailand, Laos and Cambodia, drawn on the map: [lat, lon]
export const overland = [
  [13.75, 100.5], [18.79, 98.98], [20.26, 100.41], [19.89, 102.13], [18.92, 102.45], [17.97, 102.6],
  [17.88, 102.74], [13.75, 100.5], [13.66, 102.56], [13.36, 103.86], [13.66, 102.56], [13.75, 100.5],
];

export const travelStats = [['12', 'countries'], ['3', 'crossed overland in one loop'], ['20+', 'trips around South India']];

export const travelWays = [
  ['Research first', 'I plan a trip the way I plan a build. That habit turned into', [['NoMadYa', '/p/nomadya/'], ['The Grand Tour', '/p/grandtour/']]],
  ['Overland when I can', 'Night trains, sleeper buses and land borders show you more of a place than an airport does.', []],
  ['Filmed on a 360 camera', 'Everything goes on an Insta360 and comes back as Reels and short films.', []],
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

  ['nomadya', 'NoMadYa', 'tools', 'Personal', 'Live', 'Visa rules for 199 passports, plus trip guides and costs for Indian travellers. Its AI planner is paused for now.', 'Next.js, Supabase, Vercel', v('nomadya'), '', 'nomadya'],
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

// the strongest work, shown up front; everything else is folded into "More experiments" at the end
export const MAIN = ['chennai-live', 'marina-live', 'burj', 'aurora', 'oasis', 'verdance', 'throttle',
  'scale', 'deep', 'deeptime', 'freefall', 'solar',
  'virasat', 'magic', 'jathusana', 'wss', 'peda',
  'nomadya', 'grandtour', 'cockpit', 'range', 'lorebrook', 'steeper'];

// extra real captures shown in a project's panel: [file under shots/, layout]. 'wide' is the desktop
// site scrolled part way down, 'phone' is the same live site at phone size.
export const GALLERY = {
  'aurora': [['more/aurora-3', 'phone']],
  'burj': [['more/burj-3', 'phone']],
  'chennai-live': [['more/chennai-live-3', 'phone']],
  'deep': [['more/deep-3', 'phone']],
  'deeptime': [['more/deeptime-2', 'wide']],
  'freefall': [['more/freefall-2', 'wide'], ['more/freefall-3', 'phone']],
  'grand-tour': [['more/grand-tour-2', 'wide'], ['more/grand-tour-3', 'phone']],
  'jathusana': [['more/jathusana-3', 'phone']],
  'magic-moments': [['more/magic-moments-2', 'wide'], ['more/magic-moments-3', 'phone']],
  'marina-live': [['more/marina-live-3', 'phone']],
  'nomadya': [['more/nomadya-2', 'wide'], ['more/nomadya-3', 'phone']],
  'oasis': [['more/oasis-3', 'phone']],
  'peda-lab': [['more/peda-lab-2', 'wide'], ['more/peda-lab-3', 'phone']],
  'scale': [['more/scale-2', 'wide'], ['more/scale-3', 'phone']],
  'solar': [['more/solar-3', 'phone']],
  'tarah': [['more/tarah-2', 'wide']],
  'trail': [['more/trail-3', 'phone']],
  'virasat': [['more/virasat-2', 'wide'], ['more/virasat-3', 'phone']],
  'wesortsites': [['more/wesortsites-2', 'wide'], ['more/wesortsites-3', 'phone']],
  'verdance': [['verdance-2', 'wide'], ['verdance-3', 'wide']],
  'video-ikigai': [['video-frankl', 'wide', "Man's Search for Meaning"], ['video-money', 'wide', 'The Psychology of Money'], ['video-rich', 'wide', 'Rich Dad Poor Dad']],
};

// projects with a short real recording for the tiles (public/clips/<shot>.mp4), filled in by tools/clips.cjs
export const CLIPS = ['aurora', 'deep', 'deeptime', 'freefall', 'grand-tour', 'jathusana', 'magic-moments', 'nomadya', 'oasis', 'peda-lab', 'scale', 'solar', 'tarah', 'wesortsites'];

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
  ['AI-assisted development', 'Expert at building with Claude, Claude Code and ChatGPT: I scope the build, choose the stack, review and test every change, and ship it.'],
  ['Web and 3D', 'Three.js, WebGL, React, Next.js, Vite, TypeScript, Supabase, Vercel, GitHub Pages, MapLibre, Godot.'],
  ['IT operations', 'Zoho One administration, endpoint and mobile device management, Apple Business, onboarding and user support.'],
  ['Security awareness', 'Staff training and authorised phishing simulations.'],
  ['Film', 'Beat-cut editing, colour grading, animation, 360 reframing, thumbnails and channel design.'],
  ['People', 'Front line customer service, escalations, operations under a clock.'],
];

// Every tool here is used in a real project on this machine or in my day job; the second
// field says where. Names only for work tools: nothing about how the team is set up.
export const toolbox = [
  ['Web and apps', [
    ['React and Next.js', 'NoMadYa, the We Sort Sites CRM'],
    ['TypeScript and JavaScript', 'most builds on this site'],
    ['Vite', 'the 3D worlds and this site'],
    ['Tailwind CSS', 'NoMadYa, the CRM'],
    ['GSAP and Lenis', 'scroll motion on Virasat and this site'],
    ['Supabase', 'sign in and data for NoMadYa, the CRM and a prayer app'],
    ['Vercel', 'more than fifty live sites'],
    ['GitHub, Pages and Actions', 'this site, the 3D worlds, the Lorebrook publisher'],
    ['Resend and Nodemailer', 'contact forms and sign in emails'],
    ['OpenAI API', 'the NoMadYa trip planner'],
  ]],
  ['3D, maps and games', [
    ['Three.js and WebGL', 'Chennai, Live, Burj Khalifa, Aurora, Oasis'],
    ['GLSL shaders', 'the aurora sky, the dunes, the rolling rug'],
    ['Godot and GDScript', 'Verdance and a Chennai game'],
    ['Unreal Engine and C++', 'ArcSurge'],
    ['Blender', 'product renders for scroll sites'],
    ['MapLibre', 'The Grand Tour and Varkala \'26'],
    ['OpenStreetMap and Overture data', 'the Chennai and Marina models'],
    ['Python for map data', 'building and road pipelines, with Shapely'],
    ['Roblox Luau and Rojo', 'Hill Climb'],
    ['Canvas and WebAudio', 'The Scale of Everything, Spectra'],
  ]],
  ['Video, sound and design', [
    ['ffmpeg', 'cutting, grading and encoding every film and Reel'],
    ['Remotion', 'edits built in code'],
    ['Insta360 Studio', '360 footage reframed for travel Reels'],
    ['Colour grading', 'a grade per shot, not one LUT'],
    ['Whisper', 'captions and transcripts'],
    ['librosa', 'beat grids for beat-cut edits'],
    ['F5-TTS', 'voice-over from a short voice sample'],
    ['HTML animation', 'the Lorebrook book summaries'],
  ]],
  ['Automation and AI', [
    ['Claude and Claude Code', 'daily driver for code, research and review'],
    ['ChatGPT', 'images, drafts and second opinions'],
    ['Playwright', 'screenshots, demo videos and browser QA'],
    ['Python and shell scripts', 'pipelines, audits and batch jobs'],
    ['Node.js', 'publishers, tooling and decks'],
    ['PptxGenJS', 'training decks generated from code'],
    ['Swift and AppKit', 'two native Mac overlay apps'],
    ['Chrome extensions', 'Unreel'],
    ['Android WebView', 'TV Home'],
  ]],
  ['IT and workplace', [
    ['Zoho One', 'Mail, Cliq, WorkDrive, Learn, Creator, Directory, Vault, People and CRM administration'],
    ['ManageEngine Endpoint Central', 'Windows and Mac management, patching and software deployment'],
    ['Apple Business Manager and MDM', 'Mac and iPhone enrolment'],
    ['Tailscale', 'secure remote access'],
    ['Zoom', 'meetings and webinars'],
    ['Yeastar and Telnyx', 'business calling and texting'],
    ['Security awareness', 'staff training and authorised phishing simulations'],
    ['HIPAA safeguards', 'security reviews for a healthcare team'],
  ]],
];

export const certificates = ['AVSEC', 'Dangerous Goods (DGR)', 'AOCS', 'Ramp Safety', 'International Travel Documents', 'Passenger Handling Verbiage'];

export const ventures = [
  ['We Sort Sites', 'A one person web studio for small businesses: fixed price in writing, no lock-in, and you own the site.', 'https://wesortsites.com', 'Open'],
  ['Lorebrook', 'Book summaries as short films, on YouTube, Instagram and Facebook.', 'https://www.youtube.com/@lorebrook', 'New'],
  ['Peda Lab', 'Makkan peda, the Arcot sweet, started with a friend.', 'https://makkan-peda.vercel.app', 'Side venture'],
];

// words from clients, exactly as they gave them, with their permission. Empty until they do: nothing is shown for a project without one.
// shape: 'virasat': { text: '...', who: 'Sami Meer, Virasat Carpets' }
export const QUOTES = {};

// how each was made: the hardest problem, who did what, what is next. Drafted from my own build notes; checked by me before it goes live.
export const NOTES = {
  'chennai-live': {
    hard: 'The OpenStreetMap boundary for the metro area follows an old coastline and cut Marina Beach to 37%. The fix takes land from the boundary inland and from the mapped coastline on the sea side.',
    split: 'I built the pipeline and the landmark models with AI-assisted development, and set the rules: real names as plain lit letters with no logos, building sites shown as they stand today, and roads built drive-ready.',
    next: 'Flights already follow the airport timetable. Next come trains and boats on real timetables, then ways to explore it yourself: drive, cycle, fly, walk and climb the lighthouse.',
  },
  'marina-live': {
    hard: 'Chennai Central\'s heritage building is not in OpenStreetMap at all, so its 190 by 28 metre footprint is illustrated. Every building records where its height came from, and a Sources toggle shows that.',
    split: 'It was built from my brief, in the style of an existing city model I pointed to. I built the data pipeline and the 14 landmark models with AI-assisted development. I chose to publish on GitHub Pages straight away.',
    next: 'It has not been tested on a real phone GPU yet. An 1844 lighthouse column by the High Court is mapped but not modelled.',
  },
  burj: {
    hard: 'An 828 metre tower forces the camera to tilt up, and the lake drops out of frame. A visibility search inside the page found the one balcony view that holds both the lake and the tower.',
    split: 'I asked for the Burj Khalifa and picked the scope: the tower with Downtown, a day to night slider, a scene that reacts to clicks, and a public release. The code and the fountain music were built with AI-assisted development.',
    next: 'The sound has not been checked by ear yet.',
  },
  aurora: {
    hard: 'Drawing the aurora cost about 18 ms per frame at full resolution. A small noise texture and a half resolution aurora pass brought it to a steady 60 fps at 1440 by 900.',
    split: 'After the oasis I asked for something different. I chose an Arctic aurora night over the suggested coral reef and asked for a world that reacts to you. I left the visual design open for the AI to explore, then chose.',
    next: 'The sound has only been tested in a headless browser, not by ear.',
  },
  oasis: {
    hard: 'The water caustics formula blew up to huge values, and the bloom turned the whole frame white. Clamping the value before raising it to a power fixed it.',
    split: 'I saw an AI-made dunes scene on Threads and asked whether a browser could run one. I set the scope, orbit plus drone shots for Mac browsers, then ran a polish pass. Built with AI-assisted development.',
    next: 'The sunset still reads quite orange, and the frame rate after the last palm detail pass has not been cleanly re-measured.',
  },
  virasat: {
    hard: 'On my phone the pinned scroll felt stuck. Phones and touch tablets now get a compact mode: the rug pile becomes a swipe deck with Back and Next buttons, and client homes become a swipe carousel.',
    split: 'I built it with AI-assisted development, including the shader that rolls a real rug photo into a spiral. I picked the direction, called The Weave, put the collection first and asked for 3D scroll animation.',
    next: 'Three rug names are readings of uncaptioned photos and still need Sami\'s confirmation. No prices are shown, because he answers those by message.',
  },
  verdance: {
    hard: 'A test written for the wading sound found no ground anywhere between 3 metres below sea level and the shore: a hidden 3 metre step around every coastline. One formula fix smoothed the sea floor.',
    split: 'I asked for real 3D games, then for trees you cannot walk through. I built it in Godot with AI-assisted development, about 4,600 lines of GDScript, since Unreal would not fit on my laptop, and tested it with a playtest bot.',
    next: 'Apart from the player character, all the art is generated in code, and terrain chunks are still built on the main thread.',
  },
  lorebrook: {
    hard: 'GitHub\'s free scheduler fired hours late, so videos missed their slot. A small job on my Mac now starts the runner only when an approved video is due, and the GitHub schedule stays as a backup.',
    split: 'I rated every video in the library as post, fix or skip. My note that the characters looked broken led to the 48 Laws videos being redone with chess pieces. Nothing posts without my approval.',
    next: 'Two older long videos have not had their animation redone yet, and the midday Shorts slot stays empty until a backlog is made for it.',
  },
  grandtour: {
    hard: 'The first budget assumed one euro was 90 rupees; the real rate was about 109, which alone understated the rupee total by about 20%. All 34 days were re-costed against checked prices.',
    split: 'I built the map and ran a web check of prices, routes and city photos. That check overruled the first optimistic numbers, so the app shows realistic costs and keeps the old figure as a best case.',
    next: 'Prices were checked against current fares as a stand-in for the travel season, so they are estimates, not quotes.',
  },
  peda: {
    hard: 'The allergen line goes on cards handed to strangers, so every ingredient had to be confirmed. Cashew was first left out, then confirmed from our own poster, and the line now names each tree nut.',
    split: 'I built the site and a print kit of tent card, stickers and flyers from one config. We chose to keep order cut-offs and payment details off the site and handle them in chat.',
    next: 'There are no product photos yet and no bulk price on the site. The QR code points to the site, so prices can change without reprinting.',
  },
};
