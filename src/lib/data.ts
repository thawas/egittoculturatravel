
import type { Tour, Testimonial } from './types';
import placeholderImages from './placeholder-images.json';

const toursData: Omit<Tour, 'imageUrl' | 'gallery' | 'included' | 'notIncluded'>[] = [
  {
    id: 1,
    title: 'The Grand Pyramids Discovery',
    slug: 'the-grand-pyramids-discovery',
    description: 'A breathtaking 10-day journey through the heart of ancient Egypt. Witness the majesty of the Pyramids of Giza, explore the vibrant markets of Cairo, and cruise down the legendary Nile River. This tour is a deep dive into a civilization that has captivated the world for millennia.',
    itinerary: [
      { day: 1, title: 'Arrival in Cairo', description: 'Welcome to Egypt! Transfer to your hotel and enjoy a welcome dinner.' },
      { day: 2, title: 'Giza Pyramids & Sphinx', description: 'Explore the Great Pyramids and the enigmatic Sphinx. In the evening, enjoy a sound and light show.' },
      { day: 3, title: 'Flight to Luxor & Karnak Temple', description: 'Fly to Luxor and visit the vast Karnak Temple complex, a city of temples built over 2,000 years.' },
      { day: 4, title: 'Valley of the Kings', description: 'Discover the tombs of pharaohs in the Valley of the Kings, including the famous tomb of Tutankhamun.' },
      { day: 5, title: 'Nile Cruise to Edfu', description: 'Embark on a luxurious Nile cruise. Enjoy the scenery as we sail towards Edfu.' },
      { day: 6, title: 'Temple of Horus & Kom Ombo', description: 'Visit the well-preserved Temple of Horus in Edfu and the unique twin temples of Kom Ombo.' },
      { day: 7, title: 'Aswan High Dam & Philae Temple', description: 'Explore Aswan, including the High Dam and the beautiful Philae Temple on Agilkia Island.' },
      { day: 8, title: 'Felucca Sailing & Nubian Village', description: 'Sail on a traditional felucca and visit a local Nubian village to experience their culture.' },
      { day: 9, title: 'Return to Cairo', description: 'Fly back to Cairo for a final farewell dinner.' },
      { day: 10, title: 'Departure', description: 'Transfer to the airport for your flight home.' },
    ],
    price: 1999.99,
    duration: '10 Days / 9 Nights',
    durationDays: 10,
  },
  {
    id: 2,
    title: 'Ancient Greece Odyssey',
    slug: 'ancient-greece-odyssey',
    description: "Walk in the footsteps of heroes and philosophers on this 8-day tour of Greece's most iconic sites. From the Acropolis in Athens to the mystical ruins of Delphi, this journey is an exploration of the birthplace of Western civilization.",
    itinerary: [
        { day: 1, title: 'Arrival in Athens', description: 'Arrive in Athens, the historic capital of Greece. Check into your hotel and enjoy a welcome dinner with traditional Greek cuisine.' },
        { day: 2, title: 'The Acropolis & Plaka', description: 'Visit the magnificent Acropolis and the Parthenon. Afterwards, wander through the charming streets of the Plaka district.' },
        { day: 3, title: 'Mystical Delphi', description: 'Take a day trip to Delphi, the ancient sanctuary that was once considered the center of the world. Explore the ruins and the museum.' },
        { day: 4, title: 'Journey to Olympia', description: 'Travel to Olympia, the birthplace of the Olympic Games. Visit the ancient stadium and the sanctuary of Zeus.' },
        { day: 5, title: 'Mycenae & Epidaurus', description: 'Explore the citadel of Mycenae and the ancient theatre of Epidaurus, famous for its incredible acoustics.' },
        { day: 6, title: 'Ferry to Mykonos', description: 'Take a ferry to the beautiful island of Mykonos. Enjoy its famous windmills, white-washed streets, and vibrant nightlife.' },
        { day: 7, title: 'Exploring Mykonos', description: 'A free day to relax on the beach, explore the island, or take an optional boat trip to the sacred island of Delos.' },
        { day: 8, title: 'Departure', description: 'Enjoy a final Greek breakfast before transferring to the airport for your departure.' },
    ],
    price: 2499.00,
    duration: '8 Days / 7 Nights',
    durationDays: 8,
  },
  {
    id: 3,
    title: 'Roman Empire Exploration',
    slug: 'roman-empire-exploration',
    description: "Uncover the grandeur of the Roman Empire on this week-long tour of Italy's most historic cities. Marvel at the Colosseum in Rome, wander the preserved streets of Pompeii, and embrace the Renaissance art of Florence.",
    itinerary: [
        { day: 1, title: 'Welcome to Rome', description: 'Arrive in Rome, the Eternal City. Check into your hotel and enjoy an evening stroll to the Trevi Fountain.' },
        { day: 2, title: 'Ancient Rome', description: 'A full day exploring the heart of the Roman Empire: the Colosseum, Roman Forum, and Palatine Hill.' },
        { day: 3, title: 'Vatican City', description: 'Visit Vatican City, including St. Peter\'s Basilica, the Vatican Museums, and the awe-inspiring Sistine Chapel.' },
        { day: 4, title: 'Pompeii & Sorrento Coast', description: 'Journey south to explore the remarkably preserved ruins of Pompeii, buried by the eruption of Mt. Vesuvius. Continue to the stunning Sorrento coast.' },
        { day: 5, title: 'High-Speed Train to Florence', description: 'Travel by high-speed train to Florence, the cradle of the Renaissance. Enjoy an orientation walk of the city center.' },
        { day: 6, title: 'Florence\'s Masterpieces', description: 'Admire Michelangelo\'s David at the Accademia Gallery and see the Duomo and Ponte Vecchio.' },
        { day: 7, title: 'Departure', description: 'After a final Italian breakfast, transfer to Florence airport for your flight home.' },
    ],
    price: 2150.50,
    duration: '7 Days / 6 Nights',
    durationDays: 7,
  },
  {
    id: 4,
    title: 'Japanese Cultural Journey',
    slug: 'japanese-cultural-journey',
    description: "Experience the perfect blend of ancient tradition and futuristic innovation in Japan. This 12-day tour takes you from the bustling streets of Tokyo to the serene temples of Kyoto, with a ride on the famous Shinkansen bullet train.",
    itinerary: [
        { day: 1, title: 'Arrival in Tokyo', description: 'Welcome to Tokyo! You will be met at the airport and transferred to your hotel. ' },
        { day: 2, title: 'Tokyo: Modern & Traditional', description: 'Explore both sides of Tokyo, from the bustling Shibuya Crossing to the tranquil Meiji Shrine and the historic Asakusa district.' },
        { day: 3, title: 'Hakone & Mt. Fuji Views', description: 'Travel to Hakone National Park for a boat cruise on Lake Ashi and a cable car ride with stunning views of Mt. Fuji (weather permitting).' },
        { day: 4, title: 'Bullet Train to Kyoto', description: 'Experience the speed and efficiency of the Shinkansen (bullet train) as you travel to Kyoto, Japan\'s former imperial capital.' },
        { day: 5, title: 'Kyoto\'s Temples & Gardens', description: 'Visit Kinkaku-ji (the Golden Pavilion), Ryoan-ji rock garden, and the iconic Fushimi Inari Shrine with its thousands of red torii gates.' },
        { day: 6, title: 'Arashiyama Bamboo Grove', description: 'Explore the enchanting Arashiyama Bamboo Grove and the scenic Togetsukyo Bridge.' },
        { day: 7, title: 'Nara Day Trip', description: 'Take a short trip to Nara, Japan\'s first permanent capital. Feed the friendly deer in Nara Park and visit the Great Buddha at Todai-ji Temple.' },
        { day: 8, title: 'Geisha District of Gion', description: 'Spend the afternoon and evening in Gion, Kyoto\'s famous geisha district. Enjoy a traditional dinner and perhaps spot a geiko or maiko.' },
        { day: 9, title: 'Travel to Hiroshima', description: 'Travel to Hiroshima. Visit the Peace Memorial Park and Museum, a poignant reminder of the city\'s past and a symbol of peace.' },
        { day: 10, title: 'Miyajima Island', description: 'Take a ferry to the beautiful island of Miyajima and see the famous "floating" torii gate of Itsukushima Shrine.' },
        { day: 11, title: 'Return to Tokyo', description: 'Take the bullet train back to Tokyo for a final night in the capital.' },
        { day: 12, title: 'Departure', description: 'Transfer to the airport for your flight home.' },
    ],
    price: 4500.00,
    duration: '12 Days / 11 Nights',
    durationDays: 12,
  },
    {
    id: 5,
    title: "Peruvian Highlands Adventure",
    slug: "peruvian-highlands-adventure",
    description: "Journey into the heart of the Inca Empire. This 9-day adventure takes you from the colonial city of Cusco, through the Sacred Valley, to the legendary mountaintop citadel of Machu Picchu. A trip for the truly adventurous.",
    itinerary: [
      { day: 1, title: "Arrival in Cusco", description: "Arrive in Cusco, the ancient capital of the Inca Empire. Acclimatize to the altitude and explore the city's unique blend of Inca and Spanish architecture." },
      { day: 2, title: "Sacred Valley Exploration", description: "Tour the Sacred Valley of the Incas. Visit the vibrant Pisac market and the impressive fortress of Ollantaytambo." },
      { day: 3, title: "Train to Aguas Calientes", description: "Take a scenic train ride through the Andes to Aguas Calientes, the town at the foot of Machu Picchu." },
      { day: 4, title: "Machu Picchu Sunrise", description: "Wake up early to witness the sunrise over Machu Picchu. Enjoy a guided tour of the incredible Inca citadel." },
      { day: 5, title: "Hike Huayna Picchu", description: "For the adventurous, an optional challenging hike up Huayna Picchu for breathtaking panoramic views of Machu Picchu." },
      { day: 6, title: "Return to Cusco", description: "Spend the morning at your leisure in Aguas Calientes before taking the train back to Cusco." },
      { day: 7, title: "Cusco City Tour", description: "Explore Cusco's highlights, including the Qorikancha (Temple of the Sun) and the Sacsayhuaman fortress." },
      { day: 8, title: "Rainbow Mountain Trek", description: "Embark on a challenging but rewarding day trek to the stunning Vinicunca, or Rainbow Mountain." },
      { day: 9, title: "Departure", description: "Enjoy a final Peruvian breakfast before transferring to the airport for your flight home." }
    ],
    price: 2800.00,
    duration: "9 Days / 8 Nights",
    durationDays: 9,
  },
  {
    id: 6,
    title: "New Zealand Natural Wonders",
    slug: "new-zealand-natural-wonders",
    description: "Discover the epic landscapes of New Zealand's South Island. From the fjords of Milford Sound to the glaciers of the West Coast, this 14-day tour is a nature lover's dream.",
    itinerary: [
      { day: 1, title: "Arrival in Christchurch", description: "Arrive in Christchurch, the 'Garden City', and pick up your rental vehicle. Settle in and explore the city's resilient spirit." },
      { day: 2, title: "Journey to Lake Tekapo", description: "Drive through the Canterbury Plains to the stunning turquoise waters of Lake Tekapo. Visit the Church of the Good Shepherd." },
      { day: 3, title: "Aoraki / Mount Cook National Park", description: "Explore Aoraki / Mount Cook National Park. Enjoy one of the many scenic hikes, such as the Hooker Valley Track." },
      { day: 4, title: "Drive to Queenstown", description: "A scenic drive to Queenstown, the adventure capital of the world. Enjoy the views as you pass through Lindis Pass." },
      { day: 5, title: "Queenstown Adventure", description: "A free day in Queenstown. Choose your adventure: bungee jumping, jet boating, or a more relaxed winery tour." },
      { day: 6, title: "Milford Sound Overnight Cruise", description: "Journey to the majestic Milford Sound. Board an overnight cruise to experience the tranquility and grandeur of the fjord after the crowds have left." },
      { day: 7, title: "Return to Queenstown", description: "Wake up in the serene beauty of Milford Sound. Enjoy breakfast on the cruise before returning to Queenstown." },
      { day: 8, title: "Wanaka's Famous Tree", description: "A short drive to the relaxed town of Wanaka. Visit #ThatWanakaTree and enjoy a walk along the lake." },
      { day: 9, title: "West Coast Glaciers", description: "Travel up the dramatic West Coast to the glacier region. Visit either Fox Glacier or Franz Josef Glacier." },
      { day: 10, title: "Glacier Heli-Hike", description: "An unforgettable experience: take a helicopter ride onto a glacier and explore its ice caves and crevasses with a guide." },
      { day: 11, title: "Pancake Rocks at Punakaiki", description: "Continue up the coast to Punakaiki to see the famous Pancake Rocks and Blowholes at high tide." },
      { day: 12, title: "TranzAlpine Scenic Train", description: "Drop off your car and board the TranzAlpine, one of the world's most scenic train journeys, from Greymouth back to Christchurch." },
      { day: 13, title: "Relax in Christchurch", description: "A final day to explore Christchurch, visit the Botanic Gardens, or do some last-minute souvenir shopping." },
      { day: 14, title: "Departure", description: "Transfer to the airport for your flight home, filled with memories of New Zealand's stunning scenery." }
    ],
    price: 5200.00,
    duration: "14 Days / 13 Nights",
    durationDays: 14,
  }
];

const includedNotIncluded = {
  "the-grand-pyramids-discovery": {
    included: ["9 nights accommodation", "Domestic flights (Cairo-Luxor, Aswan-Cairo)", "Nile cruise", "Most meals", "All entrance fees to sites", "Egyptologist guide"],
    notIncluded: ["International airfare", "Visa for Egypt", "Travel insurance", "Optional tipping", "Some lunches and dinners"],
  },
  "ancient-greece-odyssey": {
    included: ["7 nights accommodation", "Ferry to Mykonos", "Breakfast daily", "Welcome dinner", "All entrance fees to sites", "Modern air-conditioned coach"],
    notIncluded: ["International airfare", "Travel insurance", "Lunches and most dinners", "Optional boat trip to Delos"],
  },
  "roman-empire-exploration": {
    included: ["6 nights accommodation", "High-speed train (Rome-Florence)", "Breakfast daily", "Entrance fees to Colosseum, Vatican Museums, Pompeii", "Guided tours in Rome and Florence"],
    notIncluded: ["International airfare", "City taxes", "Travel insurance", "Lunches and dinners"],
  },
  "japanese-cultural-journey": {
    included: ["11 nights accommodation", "Japan Rail Pass for bullet trains", "Breakfast daily", "Some other meals", "Entrance fees to all mentioned sites", "Public transportation passes in cities"],
    notIncluded: ["International airfare", "Travel insurance", "Most lunches and dinners", "Optional activities"],
  },
  "peruvian-highlands-adventure": {
    included: ["8 nights accommodation", "Scenic train to Aguas Calientes", "Entrance to Machu Picchu", "Breakfast daily", "Guided tours of Sacred Valley and Cusco", "Rainbow Mountain trek"],
    notIncluded: ["International airfare", "Travel insurance", "Lunches and dinners", "Huayna Picchu entrance fee (optional)"],
  },
  "new-zealand-natural-wonders": {
    included: ["13 nights accommodation", "Rental car for 11 days", "Milford Sound overnight cruise", "TranzAlpine scenic train", "Glacier heli-hike"],
    notIncluded: ["International airfare", "Gasoline for rental car", "Most meals", "Optional activities in Queenstown"],
  }
};


const tours: Tour[] = toursData.map((tour) => {
  const tourImages = placeholderImages.tours.find(t => t.id === tour.id);
  const galleryImages = placeholderImages.gallery[tour.slug as keyof typeof placeholderImages.gallery] || [];
  const inclusions = includedNotIncluded[tour.slug as keyof typeof includedNotIncluded] || { included: [], notIncluded: [] };
  return {
    ...tour,
    imageUrl: tourImages?.src ?? '',
    gallery: galleryImages,
    included: inclusions.included,
    notIncluded: inclusions.notIncluded,
  };
});


const testimonials: Testimonial[] = [
  {
    id: 1,
    author_name: 'Emily R.',
    quote: 'The Grand Pyramids tour was absolutely magical. TourVista handled everything flawlessly. Our guide, Ahmed, was incredibly knowledgeable and passionate. I\'ve been dreaming of seeing the pyramids since I was a child, and the reality exceeded all my expectations. Highly recommended!',
    is_visible: true,
  },
  {
    id: 2,
    author_name: 'John S.',
    quote: 'An unforgettable trip through ancient Greece. The itinerary was perfectly paced, mixing famous landmarks with authentic local experiences. Our accommodations were excellent and the logistics were seamless. I felt like I was living in a history book. Thank you, TourVista!',
    is_visible: true,
  },
  {
    id: 3,
    author_name: 'Samantha L.',
    quote: 'I can\'t say enough good things about the Roman Empire tour. Seeing the Colosseum and Pompeii was awe-inspiring. The small group size made it feel very personal. I learned so much and had a fantastic time. This was my second trip with TourVista, and it won\'t be my last.',
    is_visible: true,
  },
  {
    id: 4,
    author_name: 'David C.',
    quote: 'Our family trip to Japan was a dream come true. TourVista\'s planning was meticulous. The blend of modern city life in Tokyo and the cultural richness of Kyoto was perfect for us. The guides were friendly and the bullet train was an experience in itself!',
    is_visible: true,
  },
];

// Simulate API calls
export async function getTours(): Promise<Tour[]> {
  // In a real app, you would fetch this from your database/API
  return new Promise(resolve => setTimeout(() => resolve(tours), 500));
}

export async function getTourBySlug(slug: string): Promise<Tour | undefined> {
  return new Promise(resolve => setTimeout(() => resolve(tours.find(tour => tour.slug === slug)), 500));
}

export async function getTestimonials(): Promise<Testimonial[]> {
  return new Promise(resolve => setTimeout(() => resolve(testimonials.filter(t => t.is_visible)), 500));
}
