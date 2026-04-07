export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  kycStatus: 'pending' | 'verified' | 'rejected';
  walletBalance: number;
  pachaTokens: number;
  role?: 'admin' | 'user';
  createdAt: any;
  amlRiskLevel?: string;
  fullName?: string;
}

export interface AdminStats {
  totalRaised: number;
  mercuryBalance: number;
  brexLimit: number;
  activeInvestors: number;
  parcelsSold: number;
  totalRealizedGain: number;
}

export interface Transaction {
  id: string;
  userId: string;
  type: 'investment' | 'withdrawal' | 'dividend';
  amount: number;
  tokens: number;
  status: 'completed' | 'pending' | 'failed';
  timestamp: any;
}

export interface AuthContextType {
  user: any;
  profile: UserProfile | null;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithMaster: (email: string, password: string) => Promise<boolean>;
  signOut: () => Promise<void>;
}

