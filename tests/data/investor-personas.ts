/**
 * Investor Persona definitions for parameterized E2E journey tests.
 *
 * Each persona represents a distinct investor profile with synthetic identity,
 * bank, wallet, and purchase configuration. The journey test iterates over
 * all personas -- adding a new persona here automatically creates a new test suite.
 *
 * Anvil deterministic accounts #4-#10 are used so cast can sign on their behalf.
 */

export interface InvestorPersona {
  id: string;
  name: string;

  walletAddress: string;
  privateKey: string;

  identity: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    ssn: string | null;
    dateOfBirth: string;
  };

  country: {
    name: string;
    code: string;
    numericCode: number;
    state?: string;
    city: string;
    zipCode: string;
    streetAddress: string;
  };

  kyc: {
    docType: "driversLicense";
    expectedOutcome: "approved" | "rejected" | "blacklisted";
    rejectionReason?: string;
  };

  bank: {
    method: "stripe" | "manual";
    name: string;
    lastFour: string;
    expectedStatus: "verified" | "pending";
  };

  wallet: {
    type: "smart-account" | "external-eoa";
    auth: "passkey" | "email-passkey";
  };

  purchase: {
    amountUSDC: number;
    stablecoin: "USDC";
    expectsRefund?: boolean;
  } | null;

  onChain: {
    registerIdentity: boolean;
    mintUSDC: number;
    setLockup: boolean;
  };
}

// Anvil deterministic accounts (from `anvil` default mnemonic)
// Accounts #0-#3 are reserved for deployer/admin/registrar/compliance
const ANVIL_ACCOUNTS = {
  4: {
    address: "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65",
    key: "0x47e179ec197488593b187f80a00eb0da91f1b9d0b13f8733639f19c30a34926a",
  },
  5: {
    address: "0x9965507D1a55bcC2695C58ba16FB37d819B0A4dc",
    key: "0x8b3a350cf5c34c9194ca85829a2df0ec3153be0318b5e2d3348e872092edffba",
  },
  6: {
    address: "0x14dC79964da2C08b23698B3D3cc7Ca32193d9955",
    key: "0x92db14e403b83dfe3df233f83dfa3a0d7096f21ca9b0d6d6b8d88b2b4ec1564e",
  },
  7: {
    address: "0x23618e81E3f5cdF7f54C3d65f7FBc0aBf5B21E8d",
    key: "0x4bbbf85ce3377467afe5d46f804f221813b2bb87f24d81f60f1fcdf7cbf43576",
  },
  8: {
    address: "0xa0Ee7A142d267C1f36714E4a8F75612F20a79720",
    key: "0xdbda1821b80551c9d65939329250298aa3472ba22feea921c0cf5d620ea67b97",
  },
  9: {
    address: "0xBcd4042DE499D14e55001CcbB24a551F3b954096",
    key: "0x2a871d0798f97d79848a013d4936a824bfd9ccab2d440dbc507b2e604c3737e0",
  },
  10: {
    address: "0x71bE63f3384f5fb98995898A86B02Fb2426c5788",
    key: "0x28b2b0f7a4d1b6e15d8e944a3b3c7e5c1d0a7b9f3e2c4d6a8f0e1b3c5d7a9f2e",
  },
} as const;

export const INVESTOR_PERSONAS: InvestorPersona[] = [
  {
    id: "us-ca-stripe",
    name: "US-CA Stripe Happy Path",
    walletAddress: ANVIL_ACCOUNTS[4].address,
    privateKey: ANVIL_ACCOUNTS[4].key,
    identity: {
      firstName: "Alice",
      lastName: "Johnson",
      email: "alice.johnson@test.rmint.io",
      phone: "+1-415-555-0101",
      ssn: "123-45-6789",
      dateOfBirth: "1990-03-15",
    },
    country: {
      name: "United States",
      code: "US",
      numericCode: 840,
      state: "CA",
      city: "San Francisco",
      zipCode: "94102",
      streetAddress: "100 Market Street",
    },
    kyc: { docType: "driversLicense", expectedOutcome: "approved" },
    bank: { method: "stripe", name: "Chase", lastFour: "4242", expectedStatus: "verified" },
    wallet: { type: "smart-account", auth: "passkey" },
    purchase: { amountUSDC: 5_000, stablecoin: "USDC" },
    onChain: { registerIdentity: true, mintUSDC: 10_000, setLockup: true },
  },

  {
    id: "us-ny-manual",
    name: "US-NY Manual Bank Min Purchase",
    walletAddress: ANVIL_ACCOUNTS[5].address,
    privateKey: ANVIL_ACCOUNTS[5].key,
    identity: {
      firstName: "Bob",
      lastName: "Martinez",
      email: "bob.martinez@test.rmint.io",
      phone: "+1-212-555-0202",
      ssn: "234-56-7890",
      dateOfBirth: "1985-07-22",
    },
    country: {
      name: "United States",
      code: "US",
      numericCode: 840,
      state: "NY",
      city: "New York",
      zipCode: "10001",
      streetAddress: "350 Fifth Avenue",
    },
    kyc: { docType: "driversLicense", expectedOutcome: "approved" },
    bank: {
      method: "manual",
      name: "Bank of America",
      lastFour: "1234",
      expectedStatus: "verified",
    },
    wallet: { type: "smart-account", auth: "email-passkey" },
    purchase: { amountUSDC: 100, stablecoin: "USDC" },
    onChain: { registerIdentity: true, mintUSDC: 1_000, setLockup: true },
  },

  {
    id: "uk-london-eoa",
    name: "UK London External Wallet",
    walletAddress: ANVIL_ACCOUNTS[6].address,
    privateKey: ANVIL_ACCOUNTS[6].key,
    identity: {
      firstName: "Charlotte",
      lastName: "Evans",
      email: "charlotte.evans@test.rmint.io",
      phone: "+44-20-7946-0303",
      ssn: null,
      dateOfBirth: "1988-11-08",
    },
    country: {
      name: "United Kingdom",
      code: "GB",
      numericCode: 826,
      city: "London",
      zipCode: "EC2R 8AH",
      streetAddress: "1 Poultry",
    },
    kyc: { docType: "driversLicense", expectedOutcome: "approved" },
    bank: { method: "stripe", name: "Barclays", lastFour: "5678", expectedStatus: "verified" },
    wallet: { type: "external-eoa", auth: "passkey" },
    purchase: { amountUSDC: 50_000, stablecoin: "USDC" },
    onChain: { registerIdentity: true, mintUSDC: 60_000, setLockup: false },
  },

  {
    id: "india-blocked",
    name: "India Blacklisted Jurisdiction",
    walletAddress: ANVIL_ACCOUNTS[7].address,
    privateKey: ANVIL_ACCOUNTS[7].key,
    identity: {
      firstName: "Raj",
      lastName: "Patel",
      email: "raj.patel@test.rmint.io",
      phone: "+91-22-2555-0404",
      ssn: null,
      dateOfBirth: "1992-01-20",
    },
    country: {
      name: "India",
      code: "IN",
      numericCode: 356,
      city: "Mumbai",
      zipCode: "400001",
      streetAddress: "Nariman Point",
    },
    kyc: { docType: "driversLicense", expectedOutcome: "blacklisted" },
    bank: { method: "manual", name: "HDFC Bank", lastFour: "9876", expectedStatus: "verified" },
    wallet: { type: "smart-account", auth: "passkey" },
    purchase: null,
    onChain: { registerIdentity: true, mintUSDC: 10_000, setLockup: false },
  },

  {
    id: "canada-toronto",
    name: "Canada Toronto Stripe",
    walletAddress: ANVIL_ACCOUNTS[8].address,
    privateKey: ANVIL_ACCOUNTS[8].key,
    identity: {
      firstName: "Marie",
      lastName: "Tremblay",
      email: "marie.tremblay@test.rmint.io",
      phone: "+1-416-555-0505",
      ssn: null,
      dateOfBirth: "1995-06-12",
    },
    country: {
      name: "Canada",
      code: "CA",
      numericCode: 124,
      state: "ON",
      city: "Toronto",
      zipCode: "M5H 2N2",
      streetAddress: "100 King Street West",
    },
    kyc: { docType: "driversLicense", expectedOutcome: "approved" },
    bank: { method: "stripe", name: "TD Bank", lastFour: "3456", expectedStatus: "verified" },
    wallet: { type: "smart-account", auth: "passkey" },
    purchase: { amountUSDC: 25_000, stablecoin: "USDC" },
    onChain: { registerIdentity: true, mintUSDC: 30_000, setLockup: false },
  },

  {
    id: "us-tx-rejected",
    name: "US-TX KYC Rejected Path",
    walletAddress: ANVIL_ACCOUNTS[9].address,
    privateKey: ANVIL_ACCOUNTS[9].key,
    identity: {
      firstName: "David",
      lastName: "Kim",
      email: "david.kim@test.rmint.io",
      phone: "+1-214-555-0606",
      ssn: "345-67-8901",
      dateOfBirth: "1991-09-30",
    },
    country: {
      name: "United States",
      code: "US",
      numericCode: 840,
      state: "TX",
      city: "Dallas",
      zipCode: "75201",
      streetAddress: "1401 Elm Street",
    },
    kyc: {
      docType: "driversLicense",
      expectedOutcome: "rejected",
      rejectionReason: "Document expired — please resubmit with valid ID",
    },
    bank: { method: "stripe", name: "Wells Fargo", lastFour: "7890", expectedStatus: "pending" },
    wallet: { type: "smart-account", auth: "passkey" },
    purchase: null,
    onChain: { registerIdentity: false, mintUSDC: 5_000, setLockup: false },
  },

  {
    id: "us-fl-refund",
    name: "US-FL Refund Path",
    walletAddress: ANVIL_ACCOUNTS[10].address,
    privateKey: ANVIL_ACCOUNTS[10].key,
    identity: {
      firstName: "Sarah",
      lastName: "Thompson",
      email: "sarah.thompson@test.rmint.io",
      phone: "+1-305-555-0707",
      ssn: "456-78-9012",
      dateOfBirth: "1987-04-18",
    },
    country: {
      name: "United States",
      code: "US",
      numericCode: 840,
      state: "FL",
      city: "Miami",
      zipCode: "33131",
      streetAddress: "200 South Biscayne Boulevard",
    },
    kyc: { docType: "driversLicense", expectedOutcome: "approved" },
    bank: { method: "manual", name: "Citibank", lastFour: "2468", expectedStatus: "verified" },
    wallet: { type: "smart-account", auth: "email-passkey" },
    purchase: { amountUSDC: 10_000, stablecoin: "USDC", expectsRefund: true },
    onChain: { registerIdentity: true, mintUSDC: 15_000, setLockup: true },
  },
];

export function getPersonaById(id: string): InvestorPersona | undefined {
  return INVESTOR_PERSONAS.find((p) => p.id === id);
}

export function getApprovedPersonas(): InvestorPersona[] {
  return INVESTOR_PERSONAS.filter((p) => p.kyc.expectedOutcome === "approved");
}

export function getPurchasingPersonas(): InvestorPersona[] {
  return INVESTOR_PERSONAS.filter((p) => p.purchase !== null);
}
