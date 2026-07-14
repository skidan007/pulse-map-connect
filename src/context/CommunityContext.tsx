import { createContext, useContext, useReducer, useEffect, type ReactNode } from "react";

/* ─── Types ─── */
export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  neighborhood: string;
  role: "resident" | "admin" | "moderator";
  joinedAt: string;
  verified: boolean;
  language: "en" | "yo" | "ha" | "ig" | "pcm";
  points?: number;
}

export interface Post {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  type: "alert" | "event" | "question" | "recommendation" | "general";
  title: string;
  content: string;
  images: string[];
  location: string;
  timestamp: string;
  likes: number;
  likedBy: string[];
  comments: Comment[];
  urgent: boolean;
  category: string;
  pinned: boolean;
}

export interface Comment {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  content: string;
  timestamp: string;
}

export interface Report {
  id: string;
  userId: string;
  type: "pothole" | "streetlight" | "waste" | "flooding" | "security" | "other";
  title: string;
  description: string;
  location: string;
  lat: number;
  lng: number;
  image: string;
  status: "pending" | "in-progress" | "resolved";
  upvotes: number;
  timestamp: string;
}

export interface MarketplaceItem {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  title: string;
  description: string;
  price: number;
  currency: string;
  category: "goods" | "services" | "housing" | "food" | "transport" | string;
  images: string[];
  location: string;
  timestamp: string;
  sold: boolean;
}

// Alias for pages that use "listings"
export type Listing = MarketplaceItem;

export interface Artisan {
  id: string;
  userId: string;
  name: string;
  trade: string;
  description: string;
  phone: string;
  whatsapp: string;
  rating: number;
  reviews: number;
  location: string;
  verified: boolean;
  available: boolean;
  image: string;
  tags: string[];
  rate?: string;
}

export interface Job {
  id: string;
  userId: string;
  posterName: string;
  title: string;
  description: string;
  type: "full-time" | "part-time" | "contract" | "gig" | "Full-time" | "Part-time" | "Contract" | "Freelance" | "Internship" | "Volunteer";
  category: string;
  salary: string;
  location: string;
  remote: boolean;
  timestamp: string;
  applicants: number;
  urgent: boolean;
  company?: string;
  status?: "open" | "closed";
  postedBy?: string;
}

export interface EmergencyContact {
  id: string;
  name: string;
  number: string;
  category: "police" | "fire" | "medical" | "utility" | "community";
}

export interface Notification {
  id: string;
  type: "alert" | "message" | "event" | "report" | "marketplace" | "job" | "system";
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  link?: string;
}

/* ─── State ─── */
interface CommunityState {
  user: User | null;
  users: User[];
  posts: Post[];
  reports: Report[];
  marketplaceItems: MarketplaceItem[];
  artisans: Artisan[];
  jobs: Job[];
  emergencyContacts: EmergencyContact[];
  notifications: Notification[];
  darkMode: boolean;
  language: "en" | "yo" | "ha" | "ig" | "pcm";
  loading: boolean;
  sidebarOpen: boolean;
}

const initialState: CommunityState = {
  user: null,
  users: [],
  posts: [],
  reports: [],
  marketplaceItems: [],
  artisans: [],
  jobs: [],
  emergencyContacts: [],
  notifications: [],
  darkMode: false,
  language: "en",
  loading: false,
  sidebarOpen: false,
};

/* ─── Actions ─── */
type Action =
  | { type: "SET_USER"; payload: User | null }
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "TOGGLE_DARK_MODE" }
  | { type: "SET_LANGUAGE"; payload: "en" | "yo" | "ha" | "ig" | "pcm" }
  | { type: "TOGGLE_SIDEBAR" }
  | { type: "ADD_POST"; payload: Post }
  | { type: "LIKE_POST"; payload: { postId: string; userId: string } }
  | { type: "ADD_COMMENT"; payload: { postId: string; comment: Comment } }
  | { type: "ADD_REPORT"; payload: Report }
  | { type: "UPDATE_REPORT_STATUS"; payload: { id: string; status: Report["status"] } }
  | { type: "UPDATE_REPORT_STATUS_BY_ID"; payload: { reportId: string; status: Report["status"] } }
  | { type: "UPVOTE_REPORT"; payload: string }
  | { type: "ADD_MARKETPLACE_ITEM"; payload: MarketplaceItem }
  | { type: "MARK_SOLD"; payload: string }
  | { type: "ADD_ARTISAN"; payload: Artisan }
  | { type: "ADD_JOB"; payload: Job }
  | { type: "ADD_NOTIFICATION"; payload: Notification }
  | { type: "MARK_NOTIFICATION_READ"; payload: string }
  | { type: "MARK_ALL_NOTIFICATIONS_READ" }
  | { type: "LOAD_STATE"; payload: Partial<CommunityState> }
  | { type: "DELETE_POST"; payload: string }
  | { type: "UPDATE_USER"; payload: User }
  | { type: "APPLY_JOB"; payload: string };

function reducer(state: CommunityState, action: Action): CommunityState {
  switch (action.type) {
    case "SET_USER":
      return { ...state, user: action.payload };
    case "SET_LOADING":
      return { ...state, loading: action.payload };
    case "TOGGLE_DARK_MODE":
      return { ...state, darkMode: !state.darkMode };
    case "SET_LANGUAGE":
      return { ...state, language: action.payload };
    case "TOGGLE_SIDEBAR":
      return { ...state, sidebarOpen: !state.sidebarOpen };
    case "ADD_POST":
      return { ...state, posts: [action.payload, ...(state.posts || [])] };
    case "LIKE_POST": {
      const posts = state.posts.map((p) => {
        if (p.id !== action.payload.postId) return p;
        const liked = p.likedBy.includes(action.payload.userId);
        return {
          ...p,
          likes: liked ? p.likes - 1 : p.likes + 1,
          likedBy: liked
            ? p.likedBy.filter((id) => id !== action.payload.userId)
            : [...p.likedBy, action.payload.userId],
        };
      });
      return { ...state, posts };
    }
    case "ADD_COMMENT": {
      const posts = state.posts.map((p) =>
        p.id === action.payload.postId
          ? { ...p, comments: [...p.comments, action.payload.comment] }
          : p
      );
      return { ...state, posts };
    }
    case "ADD_REPORT":
      return { ...state, reports: [action.payload, ...(state.reports || [])] };
    case "UPDATE_REPORT_STATUS": {
      const reports = state.reports.map((r) =>
        r.id === action.payload.id ? { ...r, status: action.payload.status } : r
      );
      return { ...state, reports };
    }
    case "UPDATE_REPORT_STATUS_BY_ID": {
      const reports = state.reports.map((r) =>
        r.id === action.payload.reportId ? { ...r, status: action.payload.status } : r
      );
      return { ...state, reports };
    }
    case "UPVOTE_REPORT": {
      const reports = state.reports.map((r) =>
        r.id === action.payload ? { ...r, upvotes: r.upvotes + 1 } : r
      );
      return { ...state, reports };
    }
    case "ADD_MARKETPLACE_ITEM":
      return { ...state, marketplaceItems: [action.payload, ...(state.marketplaceItems || [])] };
    case "MARK_SOLD": {
      const marketplaceItems = state.marketplaceItems.map((m) =>
        m.id === action.payload ? { ...m, sold: true } : m
      );
      return { ...state, marketplaceItems };
    }
    case "ADD_ARTISAN":
      return { ...state, artisans: [...(state.artisans || []), action.payload] };
    case "ADD_JOB":
      return { ...state, jobs: [action.payload, ...(state.jobs || [])] };
    case "ADD_NOTIFICATION":
      return { ...state, notifications: [action.payload, ...(state.notifications || [])] };
    case "MARK_NOTIFICATION_READ": {
      const notifications = state.notifications.map((n) =>
        n.id === action.payload ? { ...n, read: true } : n
      );
      return { ...state, notifications };
    }
    case "MARK_ALL_NOTIFICATIONS_READ": {
      const notifications = state.notifications.map((n) => ({ ...n, read: true }));
      return { ...state, notifications };
    }
    case "DELETE_POST": {
      const posts = (state.posts || []).filter((p) => p.id !== action.payload);
      return { ...state, posts };
    }
    case "UPDATE_USER":
      return { ...state, user: action.payload };
    case "APPLY_JOB": {
      const jobs = (state.jobs || []).map((j) =>
        j.id === action.payload ? { ...j, applicants: (j.applicants || 0) + 1 } : j
      );
      return { ...state, jobs };
    }
    case "LOAD_STATE":
      return { ...state, ...action.payload, loading: false };
    default:
      return state;
  }
}

/* ─── Context ─── */
interface CommunityContextType {
  state: CommunityState;
  dispatch: React.Dispatch<Action>;
}

const CommunityContext = createContext<CommunityContextType | undefined>(undefined);

/* ─── Seed Data ─── */
const seedUsers: User[] = [
  { id: "u1", name: "Chidi Okonkwo", email: "chidi@example.com", phone: "+2348012345678", avatar: "", neighborhood: "Ikoyi", role: "admin", joinedAt: "2024-01-15", verified: true, language: "en" },
  { id: "u2", name: "Amina Bello", email: "amina@example.com", phone: "+2348023456789", avatar: "", neighborhood: "Maitama", role: "resident", joinedAt: "2024-02-20", verified: true, language: "ha" },
  { id: "u3", name: "Femi Adeyemi", email: "femi@example.com", phone: "+2348034567890", avatar: "", neighborhood: "Yaba", role: "moderator", joinedAt: "2024-03-10", verified: true, language: "yo" },
  { id: "u4", name: "Ngozi Eze", email: "ngozi@example.com", phone: "+2348045678901", avatar: "", neighborhood: "Enugu", role: "resident", joinedAt: "2024-04-05", verified: true, language: "ig" },
  { id: "u5", name: "Tunde Balogun", email: "tunde@example.com", phone: "+2348056789012", avatar: "", neighborhood: "Surulere", role: "resident", joinedAt: "2024-05-12", verified: false, language: "en" },
  { id: "u6", name: "Blessing Okafor", email: "blessing@example.com", phone: "+2348067890123", avatar: "", neighborhood: "Ajah", role: "resident", joinedAt: "2024-06-18", verified: true, language: "pcm" },
  { id: "u7", name: "Kunle Williams", email: "kunle@example.com", phone: "+2348078901234", avatar: "", neighborhood: "Victoria Island", role: "resident", joinedAt: "2024-07-22", verified: true, language: "en" },
  { id: "u8", name: "Zainab Abdullah", email: "zainab@example.com", phone: "+2348089012345", avatar: "", neighborhood: "Gwarinpa", role: "resident", joinedAt: "2024-08-30", verified: false, language: "ha" },
];

const seedPosts: Post[] = [
  { id: "p1", userId: "u1", userName: "Chidi Okonkwo", userAvatar: "", type: "alert", title: "⚠️ Heavy Rainfall Alert", content: "Heavy rainfall expected in Ikoyi area this evening. Please stay indoors and avoid low-lying areas. Drainage teams are on standby. Call 112 for emergencies.", images: [], location: "Ikoyi", timestamp: "2025-06-15T08:30:00Z", likes: 24, likedBy: ["u2", "u3", "u4"], comments: [], urgent: true, category: "weather", pinned: true },
  { id: "p2", userId: "u2", userName: "Amina Bello", userAvatar: "", type: "event", title: "Community Clean-Up Day", content: "Join us this Saturday at 8 AM for our monthly community clean-up. Meet at the central park. Gloves and bags will be provided. Breakfast for all volunteers!", images: [], location: "Maitama Central Park", timestamp: "2025-06-14T14:00:00Z", likes: 18, likedBy: ["u1", "u3", "u5", "u6"], comments: [], urgent: false, category: "community", pinned: false },
  { id: "p3", userId: "u3", userName: "Femi Adeyemi", userAvatar: "", type: "question", title: "Recommended Internet Provider?", content: "Moving to Yaba next week. Anyone have experience with the fiber internet options in the area? Looking for reliable speeds for remote work. Thanks!", images: [], location: "Yaba", timestamp: "2025-06-14T11:15:00Z", likes: 7, likedBy: ["u1", "u4"], comments: [], urgent: false, category: "services", pinned: false },
  { id: "p4", userId: "u4", userName: "Ngozi Eze", userAvatar: "", type: "recommendation", title: "Best Suya Spot in Enugu!", content: "Found this amazing suya spot near the market. Aboki Suya - hands down the best in town! Open from 5 PM to midnight. You have to try the cow leg with extra pepper!", images: [], location: "Enugu Main Market", timestamp: "2025-06-13T19:45:00Z", likes: 32, likedBy: ["u1", "u2", "u3", "u5", "u6", "u7"], comments: [], urgent: false, category: "food", pinned: false },
  { id: "p5", userId: "u5", userName: "Tunde Balogun", userAvatar: "", type: "general", title: "New Community Garden", content: "We're starting a community garden on the empty plot at Simpson Street. Looking for volunteers to help with planting next weekend. Any green thumbs in Surulere?", images: [], location: "Surulere", timestamp: "2025-06-13T10:30:00Z", likes: 15, likedBy: ["u1", "u2", "u6"], comments: [], urgent: false, category: "community", pinned: false },
];

const seedReports: Report[] = [
  { id: "r1", userId: "u1", type: "pothole", title: "Large Pothole on Awolowo Road", description: "Dangerous pothole near the junction. Already caused damage to 3 cars this week.", location: "Awolowo Road, Ikoyi", lat: 6.449, lng: 3.434, image: "", status: "in-progress", upvotes: 12, timestamp: "2025-06-10T09:00:00Z" },
  { id: "r2", userId: "u2", type: "streetlight", title: "Streetlight Out on 3rd Avenue", description: "Complete darkness on 3rd Avenue for over a week. Safety concern for pedestrians.", location: "3rd Avenue, Gwarinpa", lat: 9.083, lng: 7.482, image: "", status: "pending", upvotes: 8, timestamp: "2025-06-12T14:30:00Z" },
  { id: "r3", userId: "u3", type: "waste", title: "Illegal Dumping Site", description: "Construction waste being dumped on empty plot. Needs immediate cleanup.", location: "Commercial Avenue, Yaba", lat: 6.456, lng: 3.382, image: "", status: "resolved", upvotes: 15, timestamp: "2025-06-08T11:00:00Z" },
];

const seedMarketplace: MarketplaceItem[] = [
  { id: "m1", userId: "u2", userName: "Amina Bello", userAvatar: "", title: "3-Bedroom Apartment for Rent", description: "Beautiful apartment in secure estate. 24/7 security, backup generator, ample parking. ₦4.5M/year.", price: 4500000, currency: "₦", category: "housing", images: [], location: "Maitama, Abuja", timestamp: "2025-06-14T10:00:00Z", sold: false },
  { id: "m2", userId: "u4", userName: "Ngozi Eze", userAvatar: "", title: "Fresh Farm Produce Weekly Box", description: "Weekly delivery of fresh vegetables, fruits, and organic eggs. Direct from farm to your door.", price: 15000, currency: "₦", category: "food", images: [], location: "Enugu", timestamp: "2025-06-13T15:00:00Z", sold: false },
  { id: "m3", userId: "u6", userName: "Blessing Okafor", userAvatar: "", title: "Professional Photography Services", description: "Event coverage, portraits, product photography. 10 years experience. Book now for your events!", price: 80000, currency: "₦", category: "services", images: [], location: "Ajah, Lagos", timestamp: "2025-06-12T09:30:00Z", sold: false },
];

const seedArtisans: Artisan[] = [
  { id: "a1", userId: "u7", name: "Kunle Williams", trade: "Electrician", description: "Licensed electrician with 15+ years experience. All electrical repairs, installation, and troubleshooting.", phone: "+2348078901234", whatsapp: "2348078901234", rating: 4.8, reviews: 47, location: "Victoria Island", verified: true, available: true, image: "", tags: ["electrical", "installation", "repair"] },
  { id: "a2", userId: "u8", name: "Zainab Abdullah", trade: "Plumber", description: "Expert plumbing services. Pipe repairs, water heater installation, drainage solutions.", phone: "+2348089012345", whatsapp: "2348089012345", rating: 4.6, reviews: 32, location: "Gwarinpa", verified: true, available: true, image: "", tags: ["plumbing", "drainage", "installation"] },
  { id: "a3", userId: "u4", name: "Ngozi Eze", trade: "Tailor", description: "Custom tailoring and alterations. Traditional and modern styles. Wedding gowns, agbada, iro and buba.", phone: "+2348045678901", whatsapp: "2348045678901", rating: 4.9, reviews: 63, location: "Enugu", verified: true, available: true, image: "", tags: ["tailoring", "fashion", "traditional"] },
];

const seedJobs: Job[] = [
  { id: "j1", userId: "u1", posterName: "Chidi Okonkwo", title: "Community Manager", description: "Manage our growing community platform. Coordinate events, moderate content, engage residents.", type: "full-time", category: "Community", salary: "₦250,000/month", location: "Lagos (Hybrid)", remote: false, timestamp: "2025-06-15T07:00:00Z", applicants: 12, urgent: true },
  { id: "j2", userId: "u3", posterName: "Femi Adeyemi", title: "Web Developer Needed", description: "Looking for a skilled React developer for a 2-month project building a local e-commerce platform.", type: "contract", category: "Technology", salary: "₦500,000 (project)", location: "Remote", remote: true, timestamp: "2025-06-14T12:00:00Z", applicants: 8, urgent: false },
  { id: "j3", userId: "u6", posterName: "Blessing Okafor", title: "Delivery Rider", description: "Send meal delivery riders needed. Flexible hours, good pay. Must have own bike and valid license.", type: "gig", category: "Logistics", salary: "₦80,000-120,000/month", location: "Ajah", remote: false, timestamp: "2025-06-13T16:00:00Z", applicants: 5, urgent: true },
];

const seedEmergencyContacts: EmergencyContact[] = [
  { id: "ec1", name: "Emergency Services (NEMA)", number: "112", category: "police" },
  { id: "ec2", name: "Lagos State Police", number: "767", category: "police" },
  { id: "ec3", name: "Federal Fire Service", number: "122", category: "fire" },
  { id: "ec4", name: "Lagos State Ambulance", number: "112", category: "medical" },
  { id: "ec5", name: "IKEDC Emergency", number: "08123999999", category: "utility" },
  { id: "ec6", name: "LASWA (Waterways)", number: "0700LASWA", category: "utility" },
  { id: "ec7", name: "Community Security", number: "08099990000", category: "community" },
  { id: "ec8", name: "Neighborhood Watch", number: "08088880000", category: "community" },
];

/* ─── Provider ─── */
export function CommunityProvider({ children }: { children: ReactNode }) {
  /* ─── Safe localStorage reader ─── */
  const getLocalStorageData = <T,>(key: string, defaultValue: T): T => {
    try {
      const data = localStorage.getItem(key);
      if (data === null) return defaultValue;
      const parsed = JSON.parse(data);
      return parsed ?? defaultValue;
    } catch (e) {
      console.error(`Error reading "${key}" from localStorage`, e);
      return defaultValue;
    }
  };

  const [state, dispatch] = useReducer(reducer, initialState, () => {
    const saved = getLocalStorageData<Partial<CommunityState>>("communityconnect_state", {});
    if (Object.keys(saved).length > 0) {
      return { ...initialState, ...saved, loading: false };
    }
    return {
      ...initialState,
      users: seedUsers,
      posts: seedPosts,
      reports: seedReports,
      marketplaceItems: seedMarketplace,
      artisans: seedArtisans,
      jobs: seedJobs,
      emergencyContacts: seedEmergencyContacts,
      loading: false,
    };
  });

  useEffect(() => {
    try {
      const { users, posts, reports, marketplaceItems, artisans, jobs, emergencyContacts, ...savable } = state;
      localStorage.setItem("communityconnect_state", JSON.stringify(savable));
    } catch (e) {
      console.error("Error saving state to localStorage", e);
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.darkMode) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [state.darkMode]);

  return (
    <CommunityContext.Provider value={{ state, dispatch }}>
      {children}
    </CommunityContext.Provider>
  );
}

export function useCommunity() {
  const ctx = useContext(CommunityContext);
  if (!ctx) throw new Error("useCommunity must be used within CommunityProvider");
  return ctx;
}

/* ─── Utility Helpers ─── */
export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 7);
}

export const neighborhoods = [
  "Ikoyi", "Victoria Island", "Lekki", "Ajah", "Surulere", "Yaba",
  "Ikeja", "Magodo", "GRA", "Maitama", "Gwarinpa", "Asokoro",
  "Wuse", "Jabi", "Enugu", "Aba", "Port Harcourt", "Benin",
  "Ibadan", "Abeokuta", "Kano", "Kaduna",
];

export const languages = [
  { code: "en" as const, name: "English", native: "English" },
  { code: "yo" as const, name: "Yoruba", native: "Èdè Yorùbá" },
  { code: "ha" as const, name: "Hausa", native: "Hausa" },
  { code: "ig" as const, name: "Igbo", native: "Igbo" },
  { code: "pcm" as const, name: "Pidgin", native: "Naija Pidgin" },
];

export const reportTypes = [
  { value: "pothole" as const, label: "Pothole", icon: "WarningCircle" },
  { value: "streetlight" as const, label: "Streetlight Out", icon: "Lightbulb" },
  { value: "waste" as const, label: "Illegal Dumping", icon: "Trash" },
  { value: "flooding" as const, label: "Flooding", icon: "Drop" },
  { value: "security" as const, label: "Security Concern", icon: "Shield" },
  { value: "other" as const, label: "Other", icon: "DotsThree" },
];