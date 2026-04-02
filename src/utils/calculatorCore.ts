export type DataType = 'PII' | 'Financial' | 'Health' | 'IP' | 'Customer';
export type Industry = 'Healthcare' | 'Finance' | 'Technology' | 'Retail' | 'Government' | 'Education' | 'Manufacturing' | 'Other';

export interface SecurityMeasures {
  encryption: boolean;
  mfa: boolean;
  training: boolean;
  irPlan: boolean;
  audits: boolean;
  siem: boolean;
}

export type Region = 'Global' | 'India';

export interface CalculationInput {
  dataTypes: DataType[];
  recordCount: number;
  industry: Industry;
  securityMeasures: SecurityMeasures;
  annualRevenue?: number;
  region: Region;
}

export interface CalculationResult {
  totalCost: number;
  costRange: [number, number];
  breakdown: {
    directCosts: {
      forensics: number;
      legal: number;
      notification: number;
      monitoring: number;
      pr: number;
    };
    regulatoryFines: {
      gdpr: number;
      primary: number; // CCPA in US, DPDP in India
      secondary: number; // HIPAA in US, DPDP Notice in India
      state: number;
    };
    businessImpact: {
      revenueLoss: number;
      customerChurn: number;
      stockImpact: number;
      brandDamage: number;
    };
  };
  recoveryTimeline: {
    detection: number;
    containment: number;
    investigation: number;
    fullRecovery: string;
  };
}

const BASE_COST_PER_RECORD: Record<DataType, number> = {
  PII: 150,
  Financial: 200,
  Health: 408,
  IP: 175,
  Customer: 140,
};

const INDUSTRY_MULTIPLIER: Record<Industry, number> = {
  Healthcare: 10.10,
  Finance: 5.97,
  Technology: 5.09,
  Retail: 3.28,
  Government: 2.07,
  Education: 3.65,
  Manufacturing: 4.73,
  Other: 3.5,
};

const SECURITY_REDUCTIONS: Record<keyof SecurityMeasures, number> = {
  encryption: 0.10,
  mfa: 0.08,
  training: 0.07,
  irPlan: 0.12,
  audits: 0.09,
  siem: 0.15,
};

export const calculateImpact = (input: CalculationInput): CalculationResult => {
  const { dataTypes, recordCount, industry, securityMeasures, annualRevenue, region } = input;

  // 1. Calculate Base Cost per Record (Average of selected types)
  const baseRate = dataTypes.length > 0 
    ? dataTypes.reduce((acc, curr) => acc + BASE_COST_PER_RECORD[curr], 0) / dataTypes.length
    : 150;

  // 2. Industry Multiplier
  const indMult = INDUSTRY_MULTIPLIER[industry];

  // 3. Scale Factor
  let scaleMult = 1.0;
  if (recordCount < 10000) scaleMult = 1.0;
  else if (recordCount < 50000) scaleMult = 1.2;
  else if (recordCount < 100000) scaleMult = 1.5;
  else scaleMult = 2.0;

  let baseImpact = baseRate * recordCount * indMult * scaleMult;

  // 4. Security Posture Adjustments (multiplicative reduction)
  let totalReduction = 0;
  Object.keys(securityMeasures).forEach((key) => {
    if (securityMeasures[key as keyof SecurityMeasures]) {
      totalReduction += SECURITY_REDUCTIONS[key as keyof SecurityMeasures];
    }
  });
  
  // Cap reduction at 50% for realism
  const finalImpact = baseImpact * (1 - Math.min(totalReduction, 0.5));

  // 5. Breakdown Logic
  const directCosts = {
    forensics: finalImpact * 0.15,
    legal: finalImpact * 0.10,
    notification: finalImpact * 0.05,
    monitoring: finalImpact * 0.08,
    pr: finalImpact * 0.04,
  };

  // 6. Regulatory Fines
  const estimatedRevenue = annualRevenue || (recordCount * 500); 
  const gdprFine = Math.min(estimatedRevenue * 0.04, 10000 * recordCount);
  
  let primaryFine = 0;
  let secondaryFine = 0;

  if (region === 'India') {
    // DPDP Act 2023 (₹250 Crore Safeguard, ₹200 Crore Notice)
    // $1 USD = ~₹83.3. So ₹250Cr = ~$30,000,000 USD
    const maxSafeguard = 30000000; 
    const maxNotice = 24000000;
    
    primaryFine = recordCount > 500000 ? maxSafeguard : (recordCount / 500000) * maxSafeguard;
    secondaryFine = recordCount > 100000 ? maxNotice : (recordCount / 100000) * maxNotice;
  } else {
    // Global / US (CCPA + HIPAA)
    primaryFine = recordCount * 750; // CCPA
    secondaryFine = input.dataTypes.includes('Health') ? recordCount * 1500 : 0; // HIPAA
  }

  // 7. Business Impact
  const revenueLoss = finalImpact * (0.3 + Math.random() * 0.2);
  const customerChurn = recordCount > 100000 ? 15 : 5;
  const stockImpact = recordCount > 1000000 ? -12 : -3;
  const brandDamage = Math.min(100, (recordCount / 100000) * 10 + 20);

  // 8. Dynamic Recovery Timeline
  // Base values in days
  let detectionDays = 204; 
  let containmentDays = 73; // Weighted avg for non-contained breaches
  let investigationDays = 60;

  // Reductions based on security maturity
  if (securityMeasures.siem) detectionDays *= 0.4; // SIEM is powerful for detection
  if (securityMeasures.audits) detectionDays *= 0.85;
  if (securityMeasures.training) detectionDays *= 0.9;
  
  if (securityMeasures.irPlan) containmentDays *= 0.55; // IR Plan is key for containment
  if (securityMeasures.mfa) containmentDays *= 0.9;
  
  if (securityMeasures.encryption) investigationDays *= 0.8;

  // Scale impact (more records = longer processing)
  const scaleMod = recordCount > 500000 ? 1.4 : recordCount > 100000 ? 1.2 : 1.0;
  detectionDays *= scaleMod;
  containmentDays *= scaleMod;

  // Regional context (India companies often report faster due to newer DPDP compliance focus)
  if (region === 'India') {
    detectionDays *= 0.9; 
    containmentDays *= 0.95;
  }

  const totalDays = Math.round(detectionDays + containmentDays + investigationDays);
  let recoveryString = "6-12 months";
  if (totalDays < 100) recoveryString = "3-5 months";
  else if (totalDays < 200) recoveryString = "5-8 months";
  else if (totalDays > 300) recoveryString = "12-24 months";

  return {
    totalCost: finalImpact,
    costRange: [finalImpact * 0.8, finalImpact * 1.2],
    breakdown: {
      directCosts,
      regulatoryFines: {
        gdpr: gdprFine,
        primary: primaryFine,
        secondary: secondaryFine,
        state: finalImpact * 0.05,
      },
      businessImpact: {
        revenueLoss,
        customerChurn,
        stockImpact,
        brandDamage,
      },
    },
    recoveryTimeline: {
      detection: Math.round(detectionDays), 
      containment: Math.round(containmentDays),
      investigation: Math.round(investigationDays),
      fullRecovery: recoveryString,
    },
  };
};
