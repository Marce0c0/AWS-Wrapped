export type ArchetypeId =
  | 'root_account'
  | 'ec2_reserved'
  | 'lambda_cold_start'
  | 's3_glacier'
  | 'spot_instance'
  | 'cloudfront_edge'
  | 'fresh_iam'
  | 'auto_scaling'
  | 'cloudwatch_lurker';

export type RarityTier =
  | 'COMMON'
  | 'UNCOMMON'
  | 'RARE'
  | 'EPIC'
  | 'LEGENDARY'
  | 'MYTHIC'
  | 'ANOMALY';

export interface PowerStats {
  uptime: number;      // 15 - 99
  hype: number;        // 15 - 99
  networking: number;  // 15 - 99
}

export interface MemberWrappedPayload {
  year: number;
  firstName: string;
  userArn: string;
  flavorSeed: 0 | 1 | 2;
  stats: {
    attendedCount: number;
    rsvpYesCount: number;
    totalCommunityEvents: number;
    slaUptime: number;
    coldStartRate: number;
    daysInCloud: number;
    communityPercentile: number;
    freeTierSavedBs: number;
    estimatedHoursLearned: number;
    peakMonth: string;
    firstDeployEvent: string;
    signatureEvent: string;
    /** Solo existe si hay 2+ RSVP con fecha en los CSV de eventos (Meetup no exporta hora de llegada). */
    rsvpTiming?: { kind: 'early' | 'last_minute'; pct: number };
    yearActivityCoverage?: number; // 0-100, % del año con actividad (opcional, scripts lo calculan)
  };
  archetype: {
    id: ArchetypeId;
    title: string;
    subtitle: string;
    rarity: RarityTier;
    accentHex: string;
    specialAbility: string;
    weakness: string;
    copy: string;
    powerStats: PowerStats;
    memeAsset: string;
    memeStamp: string;
    memeCaption: string;
  };
  forecast2027: string;
}


export type GetMyWrappedResponse =
  | { found: true; data: MemberWrappedPayload }
  | { found: false };
