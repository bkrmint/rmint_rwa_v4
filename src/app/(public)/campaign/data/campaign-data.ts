import { RestaurantCampaign } from '../types/campaign';

// Sample data for a Restaurant Campaign
export const sampleCampaignData: RestaurantCampaign = {
  id: 'rc-001',
  restaurantName: 'The Sunset Grill',
  restaurantSlug: 'sunset-grill',
  fundingGoal: 500000,
  currentFunding: 125000,
  minimumInvestment: 500,
  investorCount: 35,
  investors: [
    { name: 'Alice B.', amountInvested: 1000, dateInvested: '2025-04-10' },
    { name: 'Bob C.', amountInvested: 5000, dateInvested: '2025-04-12' },
    // Add more investors as needed
  ],
  startDate: '2025-05-01',
  endDate: '2025-08-01',
  daysRemaining: 105, // Calculate dynamically later if needed
  tokenPrice: 1.50,
  tokenSymbol: 'SUNSET',
  contractAddress: '0x1234567890abcdef1234567890abcdef12345678',
  description: {
    short: 'A vibrant eatery offering modern cuisine with stunning sunset views.',
    full: 'The Sunset Grill aims to be the premier dining destination in the area, known for its innovative menu, exceptional service, and breathtaking ambiance. We are seeking funding to expand our seating capacity and enhance our outdoor patio area.',
  },
  location: {
    address: '123 Ocean View Drive',
    city: 'Seaside Town',
    state: 'CA',
    country: 'USA',
    coordinates: {
      lat: 34.0522,
      lng: -118.2437,
    },
  },
  team: [
    {
      name: 'Chef Ramona',
      role: 'Head Chef & Co-Founder',
      bio: 'Award-winning chef with 15 years of experience in fine dining.',
      image: 'https://images.unsplash.com/photo-1581299894007-aaa50297cf16?q=80&w=400&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', // Chef portrait
      social: {
        linkedin: 'https://linkedin.com/in/cheframona',
      },
    },
    {
      name: 'Mark Stevens',
      role: 'Operations Manager & Co-Founder',
      bio: 'Experienced restaurant manager focused on efficiency and customer satisfaction.',
      image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=400&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', // Manager portrait
    },
  ],
  media: {
    heroImage: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=1200&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', // Restaurant interior
    gallery: [
      'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?q=80&w=600&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', // Plated food
      'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?q=80&w=600&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', // Restaurant setting
      'https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=600&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D'  // Another food shot
    ],
    video: 'https://www.youtube.com/watch?v=examplevideo',
  },
  financials: {
    projectedROI: 18.5, // Percentage
    revenueProjections: [
      { year: 1, amount: 800000 },
      { year: 2, amount: 1100000 },
      { year: 3, amount: 1500000 },
    ],
    profitMargin: 22, // Percentage
    breakevenPeriod: 2.5, // Years
  },
  tokenomics: {
    totalSupply: 1000000,
    distribution: {
      investors: 60, // Percentage
      team: 15,
      operations: 15,
      marketing: 10,
    },
    utility: ['Discounts on meals', 'Priority reservations', 'Exclusive event access'],
    valuation: {
      raiseTarget: 500000,
      tokenPrice: 1.50,
      marketCap: 1500000, // totalSupply * tokenPrice (adjust based on actual logic)
    },
  },
  faq: [
    { question: 'What makes Sunset Grill unique?', answer: 'Our unique selling proposition is the combination of a locally-sourced, innovative menu and unparalleled sunset views, creating a memorable dining experience.' },
    { question: 'How will the funds be used?', answer: 'Funds will primarily be used for patio expansion (40%), kitchen upgrades (30%), hiring additional staff (20%), and marketing (10%).' },
  ],
  legalDocuments: {
    prospectus: '/documents/prospectus.pdf',
    termsAndConditions: '/documents/terms.pdf',
    privacyPolicy: '/documents/privacy.pdf',
  },
  socialProof: {
    testimonials: [
      { quote: 'Best dining experience I\'ve had in years!', author: 'Satisfied Customer', role: 'Diner', image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=100&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' }, // Customer portrait
    ],
    mediaFeatures: [
      { publication: 'Seaside Gazette', title: 'Sunset Grill Heats Up Local Dining Scene', date: '2025-03-15', url: '#', logo: 'https://via.placeholder.com/150/CCCCCC/000000?text=Gazette' }, // Placeholder logo
    ],
    partners: [
      { name: 'Local Farms Co-op', logo: 'https://via.placeholder.com/150/92C952/000000?text=Local+Farms', website: '#' }, // Placeholder logo
    ],
  },
  businessPlan: {
    businessModel: 'Upscale casual dining with a focus on fresh, local ingredients and unique cocktails.',
    targetMarket: 'Tourists and local residents aged 30-65 seeking a high-quality dining experience.',
    competitiveAdvantage: 'Prime location, unique ambiance, experienced chef, strong community ties.',
    growthStrategy: 'Expand seating, introduce brunch service, host private events, build loyalty program.',
  },
};
