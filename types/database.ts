import type { ImageSourcePropType } from 'react-native';

export type Area = 'West Campus' | 'North Campus' | 'Riverside' | 'Far West' | 'Downtown';

export type Term =
  | 'Summer Session 1'
  | 'Summer Session 2'
  | 'Fall Only'
  | 'Spring Only'
  | 'Full Year';

export type BathType = 'Private bath' | 'Shared bath';
export type Sleep = 'Early bird' | 'Night owl' | 'Flexible';
export type Guests = 'Rarely' | 'Sometimes' | 'Often';
export type Noise = 'Quiet' | 'Balanced' | 'Lively';

export const AREAS: Area[] = ['West Campus', 'North Campus', 'Riverside', 'Far West', 'Downtown'];
export const TERMS: Term[] = [
  'Summer Session 1',
  'Summer Session 2',
  'Fall Only',
  'Spring Only',
  'Full Year',
];

export interface LiteProfile {
  name: string;
  major: string;
  year: string;
  avatarColor: string;
}

export interface VerifiedPhoto {
  id: string;
  uri: string;
  capturedAt: string;
  room: string;
}

export interface LeasePolicy {
  relettingFee: string;
  applicationFee: string;
  deposit: string;
  transferRule: string;
}

export interface Complex {
  id: string;
  name: string;
  area: Area;
  medianRent: number;
  policy: LeasePolicy;
}

export interface Listing {
  id: string;
  complexId: string;
  complexName: string;
  title: string;
  area: Area;
  address: string;
  rent: number;
  buyNowRent: number;
  term: Term;
  startDate: string;
  endDate: string;
  bathType: BathType;
  parking: boolean;
  furnished: boolean;
  photos: ImageSourcePropType[];
  verifiedPhotos: VerifiedPhoto[];
  amenities: string[];
  lifestyle: string[];
  description: string;
  lister: LiteProfile;
  mine?: boolean;
  postedAt: string;
}

export interface Roommate {
  id: string;
  name: string;
  major: string;
  year: string;
  avatarColor: string;
  budgetMin: number;
  budgetMax: number;
  areas: Area[];
  term: Term;
  cleanliness: number;
  sleep: Sleep;
  guests: Guests;
  noise: Noise;
  interests: string[];
  bio: string;
}

/** The student's housing preferences, collected during onboarding. */
export interface Profile {
  name: string;
  major: string;
  gradYear: string;
  area: Area;
  term: Term;
  budget: number;
  bathType: BathType;
  parking: boolean;
  furnished: boolean;
  cleanliness: number;
  sleep: Sleep;
  guests: Guests;
  noise: Noise;
  interests: string[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  provider: 'google' | 'ut-sso';
  verifiedStudent: boolean;
  /** True for the local preview account used when Supabase keys are absent. */
  isPreview?: boolean;
}

export type OfferStatus = 'pending' | 'accepted' | 'declined';

export interface Offer {
  id: string;
  listingId: string;
  listingTitle: string;
  fromName: string;
  amount: number;
  askRent: number;
  status: OfferStatus;
  direction: 'sent' | 'received';
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  from: 'me' | 'them';
  text: string;
  at: string;
}

export interface Conversation {
  id: string;
  kind: 'listing' | 'roommate';
  refId: string;
  title: string;
  subtitle: string;
  avatarColor: string;
  messages: ChatMessage[];
}

export type MatchKind = 'listing' | 'roommate';

export interface MatchEntry {
  id: string;
  kind: MatchKind;
  refId: string;
  conversationId: string;
  at: string;
}
