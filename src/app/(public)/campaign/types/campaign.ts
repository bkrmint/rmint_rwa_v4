export interface RestaurantCampaign {
  id: string;
  restaurantName: string;
  restaurantSlug: string;
  fundingGoal: number;
  currentFunding: number;
  minimumInvestment: number;
  investorCount: number;
  investors: Array<{
    name: string;
    amountInvested: number;
    dateInvested: string;
  }>;
  startDate: string;
  endDate: string;
  daysRemaining: number;
  tokenPrice: number;
  tokenSymbol: string;
  contractAddress: string;
  description: {
    short: string;
    full: string;
  };
  location: {
    address: string;
    city: string;
    state: string;
    country: string;
    coordinates?: {
      lat: number;
      lng: number;
    }
  };
  team: Array<{
    name: string;
    role: string;
    bio: string;
    image: string;
    social?: {
      linkedin?: string;
      instagram?: string;
      twitter?: string;
    };
  }>;
  media: {
    heroImage: string;
    gallery: string[];
    video?: string;
  };
  financials: {
    projectedROI: number;
    revenueProjections: Array<{
      year: number;
      amount: number;
    }>;
    profitMargin: number;
    breakevenPeriod: number;
  };
  tokenomics: {
    totalSupply: number;
    distribution: {
      investors: number;
      team: number;
      operations: number;
      marketing: number;
      reserve?: number;
    };
    utility: string[];
    lockupPeriod?: number;
    valuation: {
      raiseTarget: number;
      tokenPrice: number;
      marketCap: number;
    };
  };
  faq: Array<{
    question: string;
    answer: string;
  }>;
  legalDocuments: {
    prospectus?: string;
    termsAndConditions: string;
    privacyPolicy: string;
  };
  socialProof: {
    testimonials: Array<{
      quote: string;
      author: string;
      role?: string;
      image?: string;
    }>;
    mediaFeatures: Array<{
      publication: string;
      title: string;
      date: string;
      url: string;
      logo: string;
    }>;
    partners: Array<{
      name: string;
      logo: string;
      website?: string;
    }>;
  };
  businessPlan: {
    businessModel: string;
    targetMarket: string;
    competitiveAdvantage: string;
    growthStrategy: string;
  };
}
