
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
    title: 'Nile Cruise & Red Sea',
    slug: 'nile-cruise-red-sea',
    description: "Combine ancient wonders with beach relaxation. Cruise the Nile from Luxor to Aswan, then unwind on the beautiful shores of the Red Sea in Hurghada.",
    itinerary: [
        { day: 1, title: 'Arrival in Luxor', description: 'Arrive in Luxor and board your 5-star Nile cruise ship. Visit Karnak and Luxor Temples in the evening.' },
        { day: 2, title: 'Valley of the Kings & Hatshepsut', description: 'Explore the West Bank of Luxor, including the Valley of the Kings, Hatshepsut Temple, and the Colossi of Memnon.' },
        { day: 3, title: 'Sailing to Edfu and Kom Ombo', description: 'Sail to Edfu to visit the Temple of Horus. Continue to Kom Ombo to see the temple dedicated to Sobek and Haroeris.' },
        { day: 4, title: 'Aswan Sights', description: 'In Aswan, visit the High Dam, the Unfinished Obelisk, and the beautiful Philae Temple.' },
        { day: 5, title: 'Drive to Hurghada', description: 'Disembark from the cruise and travel by private vehicle to the Red Sea resort town of Hurghada.' },
        { day: 6, title: 'Red Sea Relaxation', description: 'Free day in Hurghada to relax on the beach, go snorkeling, or enjoy the hotel facilities.' },
        { day: 7, title: 'Desert Safari Adventure', description: 'Experience a thrilling jeep safari into the desert, visit a Bedouin village, and enjoy a traditional dinner under the stars.' },
        { day: 8, title: 'Departure', description: 'Transfer to Hurghada airport for your departure.' },
    ],
    price: 1550.00,
    duration: '8 Days / 7 Nights',
    durationDays: 8,
  },
  {
    id: 3,
    title: 'Highlights of Egypt',
    slug: 'highlights-of-egypt',
    description: "A whirlwind 7-day tour covering the absolute must-sees of Egypt, perfect for those with limited time. See the Pyramids, Egyptian Museum, and key sites in Luxor.",
    itinerary: [
        { day: 1, title: 'Welcome to Cairo', description: 'Arrive in Cairo, transfer to your hotel. Evening free to explore.' },
        { day: 2, title: 'Pyramids, Sphinx & Museum', description: 'A full day visiting the Giza Pyramids, Sphinx, and the world-renowned Egyptian Museum.' },
        { day: 3, title: 'Old Cairo', description: 'Explore the historical area of Old Cairo, including the Hanging Church and Khan el-Khalili bazaar.' },
        { day: 4, title: 'Fly to Luxor & East Bank', description: 'Fly to Luxor and visit the East Bank temples of Karnak and Luxor.' },
        { day: 5, title: 'Luxor West Bank', description: 'Explore the West Bank, visiting the Valley of the Kings and Hatshepsut Temple.' },
        { day: 6, title: 'Return to Cairo', description: 'Fly back to Cairo. Enjoy a farewell dinner cruise on the Nile.' },
        { day: 7, title: 'Departure', description: 'Transfer to Cairo airport for your flight home.' },
    ],
    price: 1250.50,
    duration: '7 Days / 6 Nights',
    durationDays: 7,
  },
  {
    id: 4,
    title: 'The Oases of the Western Desert',
    slug: 'western-desert-oases',
    description: "Venture off the beaten path into Egypt's mystical Western Desert. This 8-day 4x4 adventure takes you through stunning landscapes, remote oases, and unique cultural sites.",
    itinerary: [
        { day: 1, title: 'Cairo to Bahariya Oasis', description: 'Begin your desert adventure, driving from Cairo to Bahariya Oasis. Visit the Golden Mummies Museum.' },
        { day_2: 2, title: 'White Desert & Black Desert', description: 'Explore the contrasting landscapes of the Black Desert and the surreal, chalk-white rock formations of the White Desert. Camp overnight under the stars.' },
        { day: 3, title: 'Farafra and Dakhla Oases', description: 'Travel to Farafra Oasis to see the Badr Museum, then continue to Dakhla Oasis and explore the medieval Islamic village of Al-Qasr.' },
        { day: 4, title: 'Kharga Oasis', description: 'Journey to Kharga, the largest oasis. Visit the Temple of Hibis and the Al-Bagawat necropolis.' },
        { day: 5, title: 'Drive to Luxor', description: 'Leave the desert behind and drive to the ancient city of Luxor.' },
        { day: 6, title: 'Luxor Highlights', description: 'Visit the key sites of Luxor, including Karnak Temple and the Valley of the Kings.' },
        { day: 7, title: 'Return to Cairo', description: 'Fly from Luxor back to Cairo for your final night.' },
        { day: 8, title: 'Departure', description: 'Transfer to Cairo airport for your flight home.' },
    ],
    price: 2100.00,
    duration: '8 Days / 7 Nights',
    durationDays: 8,
  }
];

const includedNotIncluded = {
  "the-grand-pyramids-discovery": {
    included: ["9 nights accommodation", "Domestic flights (Cairo-Luxor, Aswan-Cairo)", "Nile cruise", "Most meals", "All entrance fees to sites", "Egyptologist guide"],
    notIncluded: ["International airfare", "Visa for Egypt", "Travel insurance", "Optional tipping", "Some lunches and dinners"],
  },
  "nile-cruise-red-sea": {
    included: ["4-night Nile Cruise", "3 nights in Hurghada", "All transfers", "Breakfast daily, all-inclusive on cruise", "Guided tours in Luxor & Aswan", "Desert Safari"],
    notIncluded: ["International airfare", "Visa for Egypt", "Travel insurance", "Snorkeling equipment rental"],
  },
  "highlights-of-egypt": {
    included: ["6 nights accommodation", "Domestic flights (Cairo-Luxor-Cairo)", "Breakfast daily", "Entrance fees to all mentioned sites", "Nile dinner cruise", "Expert guide"],
    notIncluded: ["International airfare", "Visa for Egypt", "Travel insurance", "Lunches and some dinners"],
  },
  "western-desert-oases": {
    included: ["7 nights accommodation (hotels & camping)", "4x4 vehicle and driver", "All meals in the desert", "Camping equipment", "Entrance fees", "Guide"],
    notIncluded: ["International airfare", "Visa for Egypt", "Travel insurance", "Meals in cities"],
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
    author_name: 'Maria S.',
    quote: 'Our trip to Egypt was a dream come true, thanks to EgittoCultura. The guides were exceptional, the hotels were top-notch, and the itinerary was perfectly planned. Seeing the Pyramids at sunrise was a moment I will never forget. A truly 5-star experience!',
    is_visible: true,
  },
  {
    id: 2,
    author_name: 'David L.',
    quote: 'The Nile cruise was the highlight of our vacation. The staff at EgittoCultura were professional and attentive to every detail from start to finish. We felt completely safe and well-cared-for throughout our journey. We highly recommend them to anyone wanting to explore Egypt.',
    is_visible: true,
  },
  {
    id: 3,
    author_name: 'Fatima Z.',
    quote: 'I booked the "Highlights of Egypt" tour and it was incredible. As a solo traveler, I appreciated how organized and safe everything was. Our guide, Mohammed, was a walking encyclopedia of Egyptian history. I learned so much and made new friends. Thank you!',
    is_visible: true,
  },
  {
    id: 4,
    author_name: 'Chen W.',
    quote: 'The desert safari was an adventure of a lifetime! EgittoCultura provided an authentic and thrilling experience. Camping in the White Desert was surreal and beautiful. I cannot recommend this unique tour enough. The logistics were flawless.',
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
