import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Linking from 'expo-linking';
import { Platform } from 'react-native';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  createSessionFromUrl,
  sessionToAppUser,
  signInWithGoogle as googleSignIn,
  signOutOfSupabase,
} from './auth';
import { MOCK_LISTINGS, MOCK_ROOMMATES, SEED_CONVERSATIONS, SEED_OFFERS } from './mockData';
import { supabase } from './supabase';
import type {
  Conversation,
  Listing,
  MatchEntry,
  Offer,
  Profile,
  Roommate,
  User,
  VerifiedPhoto,
} from '../types/database';

const STORAGE_KEY = 'nook:state:v1';

interface PersistedState {
  user: User | null;
  profile: Profile | null;
  likedListingIds: string[];
  likedRoommateIds: string[];
  matches: MatchEntry[];
  offers: Offer[];
  conversations: Conversation[];
  verifications: Record<string, VerifiedPhoto[]>;
}

const EMPTY_STATE: PersistedState = {
  user: null,
  profile: null,
  // The demo already has one open match with Maya, so the inbox has a real chat.
  likedListingIds: ['l2'],
  likedRoommateIds: [],
  matches: [
    {
      id: 'match-listing-l2',
      kind: 'listing',
      refId: 'l2',
      conversationId: 'conv-listing-l2',
      at: '2026-12-11T18:00:00.000Z',
    },
  ],
  offers: SEED_OFFERS,
  conversations: SEED_CONVERSATIONS,
  verifications: {},
};

const nowIso = () => new Date().toISOString();
const uid = (prefix: string) => `${prefix}-${Date.now()}-${Math.round(Math.random() * 9999)}`;

function convoForListing(listing: Listing): Conversation {
  return {
    id: `conv-listing-${listing.id}`,
    kind: 'listing',
    refId: listing.id,
    title: listing.lister.name,
    subtitle: `${listing.complexName} · ${listing.term}`,
    avatarColor: listing.lister.avatarColor,
    messages: [],
  };
}

function convoForRoommate(roommate: Roommate): Conversation {
  return {
    id: `conv-roommate-${roommate.id}`,
    kind: 'roommate',
    refId: roommate.id,
    title: roommate.name,
    subtitle: `${roommate.major} · ${roommate.year}`,
    avatarColor: roommate.avatarColor,
    messages: [],
  };
}

interface StoreValue {
  hydrated: boolean;
  user: User | null;
  profile: Profile | null;
  matches: MatchEntry[];
  offers: Offer[];
  conversations: Conversation[];
  listings: Listing[];
  roommates: Roommate[];
  deckListings: Listing[];
  deckRoommates: Roommate[];
  myListings: Listing[];
  verificationCount: (listingId: string) => number;
  isLiked: (kind: 'listing' | 'roommate', refId: string) => boolean;
  getListing: (id: string) => Listing | undefined;
  getConversation: (id: string) => Conversation | undefined;
  signInWithGoogle: () => Promise<'live' | 'preview'>;
  signInWithUT: () => void;
  signOut: () => void;
  saveProfile: (profile: Profile) => void;
  likeListing: (listing: Listing) => string;
  likeRoommate: (roommate: Roommate) => string;
  passListing: (id: string) => void;
  passRoommate: (id: string) => void;
  claimListing: (listing: Listing) => string;
  sendOffer: (listing: Listing, amount: number) => void;
  respondOffer: (offerId: string, accept: boolean) => void;
  sendMessage: (conversationId: string, text: string) => void;
  addVerification: (listingId: string, room: string, uri: string) => void;
  createListing: (listing: Listing) => void;
}

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(EMPTY_STATE);
  const [createdListings, setCreatedListings] = useState<Listing[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load saved state once.
  useEffect(() => {
    let alive = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!alive || !raw) return;
        const parsed = JSON.parse(raw) as Partial<PersistedState>;
        setState((prev) => ({
          // A real Supabase session may finish loading first. Do not overwrite it.
          user: prev.user ?? parsed.user ?? null,
          profile: parsed.profile ?? null,
          likedListingIds: parsed.likedListingIds ?? [],
          likedRoommateIds: parsed.likedRoommateIds ?? [],
          matches: parsed.matches ?? [],
          offers: parsed.offers ?? SEED_OFFERS,
          conversations: parsed.conversations ?? SEED_CONVERSATIONS,
          verifications: parsed.verifications ?? {},
        }));
      })
      .catch(() => {
        // Corrupt storage: start fresh instead of blocking the app.
      })
      .finally(() => {
        if (alive) setHydrated(true);
      });
    return () => {
      alive = false;
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, []);

  // Save after hydrate, debounced.
  useEffect(() => {
    if (!hydrated) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => {});
    }, 250);
  }, [state, hydrated]);

  // Real auth: restore the Supabase session, follow sign-in changes, and catch deep links.
  useEffect(() => {
    if (!supabase) return;
    let alive = true;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (alive && data.session) {
          const session = data.session;
          setState((prev) => ({ ...prev, user: sessionToAppUser(session) }));
        }
      })
      .catch(() => {});

    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!alive) return;
      if (event === 'SIGNED_OUT') {
        setState((prev) => (prev.user ? { ...prev, user: null } : prev));
      } else if (session) {
        setState((prev) => ({ ...prev, user: sessionToAppUser(session) }));
      }
    });

    const linkSub = Linking.addEventListener('url', ({ url }) => {
      createSessionFromUrl(url).catch(() => {});
    });

    return () => {
      alive = false;
      listener.subscription.unsubscribe();
      linkSub.remove();
    };
  }, []);

  const signInWithGoogle = useCallback(async (): Promise<'live' | 'preview'> => {
    if (!supabase || Platform.OS === 'web') {
      // Web portfolio preview uses a demo account. Phone builds use real Google sign-in.
      setState((prev) => ({
        ...prev,
        user: {
          id: 'u-preview',
          name: 'Sarah Chen',
          email: 'sarah.chen@demo.nook',
          provider: 'google',
          verifiedStudent: false,
          isPreview: true,
        },
      }));
      return 'preview';
    }
    const session = await googleSignIn();
    setState((prev) => ({ ...prev, user: sessionToAppUser(session) }));
    return 'live';
  }, []);

  // UT Austin SSO stays a placeholder until university admin access is granted.
  const signInWithUT = useCallback(() => {
    setState((prev) => ({
      ...prev,
      user: {
        id: 'u-ut-demo',
        name: 'Sarah Chen',
        email: 'sarah.chen@utexas.edu',
        provider: 'ut-sso',
        verifiedStudent: true,
      },
    }));
  }, []);

  const signOut = useCallback(() => {
    AsyncStorage.removeItem(STORAGE_KEY).catch(() => {});
    void signOutOfSupabase().catch(() => {});
    setState(EMPTY_STATE);
    setCreatedListings([]);
  }, []);

  const saveProfile = useCallback((profile: Profile) => {
    setState((prev) => ({ ...prev, profile }));
  }, []);

  const listings = useMemo<Listing[]>(() => {
    const all = [...MOCK_LISTINGS, ...createdListings];
    return all.map((listing) => {
      const extra = state.verifications[listing.id];
      if (!extra || extra.length === 0) return listing;
      const known = new Set(listing.verifiedPhotos.map((p) => p.id));
      return { ...listing, verifiedPhotos: [...listing.verifiedPhotos, ...extra.filter((p) => !known.has(p.id))] };
    });
  }, [createdListings, state.verifications]);

  const isLiked = useCallback(
    (kind: 'listing' | 'roommate', refId: string) =>
      kind === 'listing' ? state.likedListingIds.includes(refId) : state.likedRoommateIds.includes(refId),
    [state.likedListingIds, state.likedRoommateIds],
  );

  const getListing = useCallback((id: string) => listings.find((l) => l.id === id), [listings]);

  const getConversation = useCallback(
    (id: string) => state.conversations.find((c) => c.id === id),
    [state.conversations],
  );

  const addConversation = useCallback((conversation: Conversation) => {
    setState((prev) => {
      if (prev.conversations.some((c) => c.id === conversation.id)) return prev;
      return { ...prev, conversations: [conversation, ...prev.conversations] };
    });
  }, []);

  const likeListing = useCallback(
    (listing: Listing) => {
      const conversation = convoForListing(listing);
      const match: MatchEntry = {
        id: `match-listing-${listing.id}`,
        kind: 'listing',
        refId: listing.id,
        conversationId: conversation.id,
        at: nowIso(),
      };
      setState((prev) => {
        if (prev.likedListingIds.includes(listing.id)) return prev;
        return {
          ...prev,
          likedListingIds: [...prev.likedListingIds, listing.id],
          matches: [...prev.matches.filter((m) => m.id !== match.id), match],
          conversations: prev.conversations.some((c) => c.id === conversation.id)
            ? prev.conversations
            : [conversation, ...prev.conversations],
        };
      });
      return conversation.id;
    },
    [],
  );

  const likeRoommate = useCallback((roommate: Roommate) => {
    const conversation = convoForRoommate(roommate);
    const match: MatchEntry = {
      id: `match-roommate-${roommate.id}`,
      kind: 'roommate',
      refId: roommate.id,
      conversationId: conversation.id,
      at: nowIso(),
    };
    setState((prev) => {
      if (prev.likedRoommateIds.includes(roommate.id)) return prev;
      return {
        ...prev,
        likedRoommateIds: [...prev.likedRoommateIds, roommate.id],
        matches: [...prev.matches.filter((m) => m.id !== match.id), match],
        conversations: prev.conversations.some((c) => c.id === conversation.id)
          ? prev.conversations
          : [conversation, ...prev.conversations],
      };
    });
    return conversation.id;
  }, []);

  const passListing = useCallback((id: string) => {
    setState((prev) =>
      prev.likedListingIds.includes(id) ? prev : { ...prev, likedListingIds: [...prev.likedListingIds, id] },
    );
  }, []);

  const passRoommate = useCallback((id: string) => {
    setState((prev) =>
      prev.likedRoommateIds.includes(id) ? prev : { ...prev, likedRoommateIds: [...prev.likedRoommateIds, id] },
    );
  }, []);

  const claimListing = useCallback(
    (listing: Listing) => {
      const conversation = convoForListing(listing);
      const price = `$${listing.buyNowRent.toLocaleString()}/mo`;
      setState((prev) => {
        const existing = prev.conversations.find((c) => c.id === conversation.id);
        const claimedAt = nowIso();
        const base = existing ?? conversation;
        const updated: Conversation = {
          ...base,
          messages: [
            ...base.messages,
            {
              id: uid('msg'),
              from: 'me',
              text: `I'd like to claim this room at ${price}. Is the lease still available?`,
              at: claimedAt,
            },
            {
              id: uid('msg'),
              from: 'them',
              text: 'Yes! I can hold it for you. Shall we sort out the transfer details this week?',
              at: claimedAt,
            },
          ],
        };
        const already = prev.conversations.some((c) => c.id === conversation.id);
        return {
          ...prev,
          likedListingIds: prev.likedListingIds.includes(listing.id)
            ? prev.likedListingIds
            : [...prev.likedListingIds, listing.id],
          conversations: already
            ? prev.conversations.map((c) => (c.id === conversation.id ? updated : c))
            : [updated, ...prev.conversations],
        };
      });
      return conversation.id;
    },
    [],
  );

  const sendOffer = useCallback((listing: Listing, amount: number) => {
    const offer: Offer = {
      id: uid('offer'),
      listingId: listing.id,
      listingTitle: listing.title,
      fromName: 'You',
      amount,
      askRent: listing.rent,
      status: 'pending',
      direction: 'sent',
      createdAt: nowIso(),
    };
    setState((prev) => {
      const others = prev.offers.filter(
        (o) => !(o.direction === 'sent' && o.listingId === listing.id && o.status === 'pending'),
      );
      return { ...prev, offers: [offer, ...others] };
    });
  }, []);

  const respondOffer = useCallback((offerId: string, accept: boolean) => {
    setState((prev) => {
      const offer = prev.offers.find((o) => o.id === offerId);
      if (!offer) return prev;
      const status = accept ? 'accepted' : 'declined';
      const conversationId = `conv-offer-${offer.id}`;
      const already = prev.conversations.some((c) => c.id === conversationId);
      const conversation: Conversation = {
        id: conversationId,
        kind: 'listing',
        refId: offer.listingId,
        title: offer.fromName,
        subtitle: `${offer.listingTitle} · offer accepted`,
        avatarColor: '#6F8A66',
        messages: [
          {
            id: uid('msg'),
            from: 'them',
            text: `Thanks for accepting my offer of $${offer.amount.toLocaleString()}/mo! When can we do the lease transfer?`,
            at: nowIso(),
          },
        ],
      };
      return {
        ...prev,
        offers: prev.offers.map((o) => (o.id === offerId ? { ...o, status } : o)),
        conversations: accept && !already ? [conversation, ...prev.conversations] : prev.conversations,
      };
    });
  }, []);

  const sendMessage = useCallback((conversationId: string, text: string) => {
    const clean = text.trim();
    if (!clean) return;
    setState((prev) => ({
      ...prev,
      conversations: prev.conversations.map((c) =>
        c.id === conversationId
          ? {
              ...c,
              messages: [...c.messages, { id: uid('msg'), from: 'me' as const, text: clean, at: nowIso() }],
            }
          : c,
      ),
    }));
  }, []);

  const addVerification = useCallback((listingId: string, room: string, uri: string) => {
    setState((prev) => {
      const photo: VerifiedPhoto = { id: uid('vp'), uri, capturedAt: nowIso(), room };
      return {
        ...prev,
        verifications: {
          ...prev.verifications,
          [listingId]: [...(prev.verifications[listingId] ?? []), photo],
        },
      };
    });
  }, []);

  const createListing = useCallback((listing: Listing) => {
    setCreatedListings((prev) => [listing, ...prev]);
  }, []);

  const verificationCount = useCallback(
    (listingId: string) => state.verifications[listingId]?.length ?? 0,
    [state.verifications],
  );

  const myListings = useMemo(() => listings.filter((l) => l.mine), [listings]);

  const deckListings = useMemo(
    () => listings.filter((l) => !l.mine && !state.likedListingIds.includes(l.id)),
    [listings, state.likedListingIds],
  );

  const deckRoommates = useMemo(
    () => MOCK_ROOMMATES.filter((r) => !state.likedRoommateIds.includes(r.id)),
    [state.likedRoommateIds],
  );

  const value: StoreValue = {
    hydrated,
    user: state.user,
    profile: state.profile,
    matches: state.matches,
    offers: state.offers,
    conversations: state.conversations,
    listings,
    roommates: MOCK_ROOMMATES,
    deckListings,
    deckRoommates,
    myListings,
    verificationCount,
    isLiked,
    getListing,
    getConversation,
    signInWithGoogle,
    signInWithUT,
    signOut,
    saveProfile,
    likeListing,
    likeRoommate,
    passListing,
    passRoommate,
    claimListing,
    sendOffer,
    respondOffer,
    sendMessage,
    addVerification,
    createListing,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const value = useContext(StoreContext);
  if (!value) throw new Error('useStore must be used inside StoreProvider');
  return value;
}
