import type { Complex } from '../types/database';

/**
 * Sample buildings around UT Austin.
 * Fees are realistic placeholders, not official quotes.
 * Always confirm with the leasing office before signing.
 */
export const COMPLEXES: Complex[] = [
  {
    id: 'rio-grande-lofts',
    name: 'Rio Grande Lofts',
    area: 'West Campus',
    medianRent: 1180,
    policy: {
      relettingFee: '85% of one month rent ($1,003 typical)',
      applicationFee: '$50 per applicant',
      deposit: '$300 refundable',
      transferRule: 'New tenant must pass the same screening. Lease transfer needs written approval.',
    },
  },
  {
    id: 'quarters-west',
    name: 'The Quarters West Campus',
    area: 'West Campus',
    medianRent: 1245,
    policy: {
      relettingFee: '$300 flat reletting fee',
      applicationFee: '$75 per applicant',
      deposit: '$250 refundable',
      transferRule: 'Per-bed lease. Relet must be a UT student and sign a new lease.',
    },
  },
  {
    id: '2400-nueces',
    name: '2400 Nueces',
    area: 'West Campus',
    medianRent: 1320,
    policy: {
      relettingFee: 'One month rent',
      applicationFee: '$40 per applicant',
      deposit: '$400 refundable',
      transferRule: 'Sublease runs through the leasing office. Sublessee pays a $100 admin fee.',
    },
  },
  {
    id: 'callaway-house',
    name: 'Callaway House',
    area: 'West Campus',
    medianRent: 1395,
    policy: {
      relettingFee: 'No reletting fee for an approved transfer',
      applicationFee: '$60 per applicant',
      deposit: 'No deposit. $150 move-in fee.',
      transferRule: 'Roommate transfer is free. Lease transfer needs 30 days notice.',
    },
  },
  {
    id: 'sterling-house',
    name: 'Sterling House',
    area: 'North Campus',
    medianRent: 965,
    policy: {
      relettingFee: '$350 or 10% of remaining rent',
      applicationFee: '$45 per applicant',
      deposit: '$200 refundable',
      transferRule: 'Sublessee must be a current student. Office approval takes 3-5 days.',
    },
  },
  {
    id: 'hyde-park',
    name: 'Hyde Park Flats',
    area: 'North Campus',
    medianRent: 895,
    policy: {
      relettingFee: '$250 flat',
      applicationFee: '$35 per applicant',
      deposit: '$300 refundable',
      transferRule: 'Owner approval required. Utilities stay in the original name.',
    },
  },
  {
    id: 'riverside-villas',
    name: 'Riverside Villas',
    area: 'Riverside',
    medianRent: 745,
    policy: {
      relettingFee: '$150 plus $50 screening',
      applicationFee: '$30 per applicant',
      deposit: '$150 refundable',
      transferRule: 'Shuttle-served building. Sublease must end before the lease term ends.',
    },
  },
  {
    id: 'far-west-commons',
    name: 'Far West Commons',
    area: 'Far West',
    medianRent: 940,
    policy: {
      relettingFee: 'Half of one month rent',
      applicationFee: '$40 per applicant',
      deposit: '$250 refundable',
      transferRule: 'Landlord interview required. Parking permit transfers with the unit.',
    },
  },
  {
    id: 'block-downtown',
    name: 'The Block on 23rd',
    area: 'Downtown',
    medianRent: 1260,
    policy: {
      relettingFee: '80% of one month rent',
      applicationFee: '$55 per applicant',
      deposit: '$350 refundable',
      transferRule: 'Per-bed lease. Approved relet signs a fresh lease online.',
    },
  },
];

export function getComplex(id: string): Complex | undefined {
  return COMPLEXES.find((c) => c.id === id);
}

export function areaMedian(area: string): number {
  const rents = COMPLEXES.filter((c) => c.area === area).map((c) => c.medianRent);
  if (rents.length === 0) return 0;
  return Math.round(rents.reduce((sum, r) => sum + r, 0) / rents.length);
}
