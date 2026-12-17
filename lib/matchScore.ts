import type { Listing, Profile, Roommate } from '../types/database';

export interface ScoreFactor {
  label: string;
  detail: string;
  points: number;
  max: number;
}

export interface ScoreResult {
  score: number;
  factors: ScoreFactor[];
  /** Friendly, non-price-only framing used on cards. */
  headline: string;
}

function clamp01(n: number): number {
  return Math.max(0, Math.min(1, n));
}

function money(n: number): string {
  return `$${Math.round(n).toLocaleString()}`;
}

/**
 * Jobright-style percentage: how well a listing fits the student, across
 * location, term, budget, layout and lifestyle. Price is one factor, not all.
 */
export function scoreListing(listing: Listing, profile: Profile): ScoreResult {
  const areaScore =
    listing.area === profile.area ? 1 : listing.area === 'West Campus' && profile.area !== 'Downtown' ? 0.35 : 0.1;

  const termScore = listing.term === profile.term ? 1 : profile.term === 'Full Year' ? 0.4 : 0.15;

  const over = listing.rent - profile.budget;
  const budgetScore = over <= 0 ? 1 : over <= profile.budget * 0.08 ? 0.75 : over <= profile.budget * 0.2 ? 0.4 : 0.1;

  const layoutParts = [
    listing.bathType === profile.bathType ? 1 : 0.3,
    profile.parking ? (listing.parking ? 1 : 0.2) : 1,
    profile.furnished ? (listing.furnished ? 1 : 0.4) : 0.85,
  ];
  const layoutScore = layoutParts.reduce((a, b) => a + b, 0) / layoutParts.length;

  const wanted = new Set(profile.interests.map((i) => i.toLowerCase()));
  const overlaps = listing.lifestyle.filter((tag) => wanted.has(tag.toLowerCase())).length;
  const lifestyleScore = overlaps === 0 ? 0.45 : clamp01(0.6 + overlaps * 0.2);

  const factors: ScoreFactor[] = [
    {
      label: 'Neighborhood',
      detail: listing.area === profile.area ? `${listing.area} is your first pick` : `${listing.area} vs. your pick, ${profile.area}`,
      points: Math.round(areaScore * 30),
      max: 30,
    },
    {
      label: 'Term',
      detail: listing.term === profile.term ? 'Matches your dates' : `${listing.term} vs. ${profile.term}`,
      points: Math.round(termScore * 20),
      max: 20,
    },
    {
      label: 'Budget',
      detail: over <= 0 ? `${money(profile.budget - listing.rent)} under your budget` : `${money(over)} over your monthly budget`,
      points: Math.round(budgetScore * 25),
      max: 25,
    },
    {
      label: 'Layout',
      detail: [listing.bathType, listing.parking ? 'parking' : 'no parking', listing.furnished ? 'furnished' : 'unfurnished'].join(' · '),
      points: Math.round(layoutScore * 15),
      max: 15,
    },
    {
      label: 'Lifestyle',
      detail: overlaps > 0 ? `${overlaps} shared interest${overlaps > 1 ? 's' : ''}` : 'No shared tags yet',
      points: Math.round(lifestyleScore * 10),
      max: 10,
    },
  ];

  const score = factors.reduce((sum, f) => sum + f.points, 0);
  const headline =
    score >= 85
      ? 'Top fit for your search'
      : score >= 70
        ? 'Strong fit with small gaps'
        : score >= 50
          ? 'Some trade-offs to weigh'
          : 'A stretch for your preferences';

  return { score, factors, headline };
}

export function scoreRoommate(roommate: Roommate, profile: Profile): ScoreResult {
  const areaScore = roommate.areas.includes(profile.area) ? 1 : 0.15;
  const budgetScore = profile.budget >= roommate.budgetMin && profile.budget <= roommate.budgetMax ? 1 : 0.3;

  const habitParts = [
    1 - Math.abs(roommate.cleanliness - profile.cleanliness) / 4,
    roommate.sleep === profile.sleep || roommate.sleep === 'Flexible' || profile.sleep === 'Flexible' ? 1 : 0.3,
    roommate.guests === profile.guests ? 1 : 0.5,
    roommate.noise === profile.noise ? 1 : 0.5,
  ];
  const habitScore = habitParts.reduce((a, b) => a + b, 0) / habitParts.length;

  const mine = new Set(profile.interests.map((i) => i.toLowerCase()));
  const overlaps = roommate.interests.filter((tag) => mine.has(tag.toLowerCase())).length;
  const lifestyleScore = overlaps === 0 ? 0.5 : clamp01(0.65 + overlaps * 0.15);

  const factors: ScoreFactor[] = [
    {
      label: 'Neighborhood',
      detail: roommate.areas.includes(profile.area) ? `${profile.area} works for both of you` : 'Different areas in mind',
      points: Math.round(areaScore * 25),
      max: 25,
    },
    {
      label: 'Budget',
      detail: `${money(roommate.budgetMin)}–${money(roommate.budgetMax)} range`,
      points: Math.round(budgetScore * 25),
      max: 25,
    },
    {
      label: 'Living habits',
      detail: `${roommate.cleanliness}/5 tidy · ${roommate.sleep.toLowerCase()} · guests ${roommate.guests.toLowerCase()}`,
      points: Math.round(habitScore * 35),
      max: 35,
    },
    {
      label: 'Shared interests',
      detail: overlaps > 0 ? `${overlaps} in common` : 'Something new to learn',
      points: Math.round(lifestyleScore * 15),
      max: 15,
    },
  ];

  const score = factors.reduce((sum, f) => sum + f.points, 0);
  const headline = score >= 85 ? 'Very compatible' : score >= 70 ? 'Good match' : score >= 50 ? 'Worth a chat' : 'Different rhythms';

  return { score, factors, headline };
}
