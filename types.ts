
export interface Campaign {
  id: string;
  title: string;
  patientName: string;
  medicalCondition: string;
  description: string;
  targetAmount: number;
  raisedAmount: number;
  emergencyAdvance: number;
  isEmergency: boolean;
  hospitalName: string;
  location: string;
  imageUrl: string;
  createdAt: string;
  donorsCount: number;
  verifiedDocuments?: string[];
  contactNumber: string;
  payoutDetails: {
    type: 'upi' | 'bank';
    upiId?: string;
    accountNumber?: string;
    ifscCode?: string;
    bankName?: string;
  };
}

export interface GovScheme {
  name: string;
  description: string;
  eligibility: string;
  applyLink: string;
}

export interface TransparencyMetric {
  name: string;
  value: number;
}
