export interface KYCResult {
  documentData: {
    fullName: string;
    idNumber: string;
    expiryDate: string;
  };
  amlVerdict: {
    approved: boolean;
    riskLevel: 'low' | 'medium' | 'high';
    findings: string;
    sources: string[];
  };
  confidenceScore: number;
}

/**
 * @deprecated Use backend endpoint /api/kyc/verify instead.
 * This file now only contains types for the KYC result.
 */
export async function orchestrateKYC(userId: string, base64Image: string): Promise<KYCResult> {
  throw new Error("orchestrateKYC is deprecated. Use backend endpoint /api/kyc/verify instead.");
}
