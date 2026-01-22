import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { v4 as uuidv4 } from 'uuid';
import {
  Contact, TeamMember, Meeting, Room, Event,
  EmailTemplate, ActivityItem, SwapRequest,
  ContactStatus, MeetingStatus, RoomStatus, TeamMemberStatus
} from '../types';
import {
  currentEvent as defaultEvent,
  teamMembers as defaultTeamMembers,
  contacts as defaultContacts,
  meetings as defaultMeetings,
  rooms as defaultRooms,
  emailTemplates as defaultEmailTemplates,
  swapRequests as defaultSwapRequests,
  activityFeed as defaultActivityFeed
} from './mockData';

// State shape
interface AppState {
  event: Event;
  teamMembers: TeamMember[];
  contacts: Contact[];
  meetings: Meeting[];
  rooms: Room[];
  emailTemplates: EmailTemplate[];
  swapRequests: SwapRequest[];
  activityFeed: ActivityItem[];
  currentUserId: string;
}

// Action types
type AppAction =
  | { type: 'SET_STATE'; payload: Partial<AppState> }
  | { type: 'ADD_CONTACT'; payload: Contact }
  | { type: 'UPDATE_CONTACT'; payload: Contact }
  | { type: 'DELETE_CONTACT'; payload: string }
  | { type: 'UPDATE_CONTACT_STATUS'; payload: { id: string; status: ContactStatus } }
  | { type: 'ADD_MEETING'; payload: Meeting }
  | { type: 'UPDATE_MEETING'; payload: Meeting }
  | { type: 'DELETE_MEETING'; payload: string }
  | { type: 'CHECK_IN_MEETING'; payload: string }
  | { type: 'COMPLETE_MEETING'; payload: { id: string; outcome: Meeting['outcome'] } }
  | { type: 'UPDATE_ROOM_STATUS'; payload: { id: string; status: RoomStatus } }
  | { type: 'ASSIGN_LEAD_TO_MEETING'; payload: { meetingId: string; leadId: string } }
  | { type: 'UPDATE_TEAM_MEMBER_STATUS'; payload: { id: string; status: TeamMemberStatus } }
  | { type: 'ADD_SWAP_REQUEST'; payload: SwapRequest }
  | { type: 'RESOLVE_SWAP_REQUEST'; payload: { id: string; accepted: boolean; acceptedById?: string } }
  | { type: 'ADD_ACTIVITY'; payload: ActivityItem }
  | { type: 'ADD_NOTE_TO_CONTACT'; payload: { contactId: string; content: string; authorId: string; authorName: string } }
  | { type: 'ADD_NOTE_TO_MEETING'; payload: { meetingId: string; content: string; authorId: string; authorName: string } };

// Local storage key
const STORAGE_KEY = 'monarch-app-state';

// Load state from local storage
const loadState = (): AppState | null => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (e) {
    console.error('Failed to load state from localStorage:', e);
  }
  return null;
};

// Save state to local storage
const saveState = (state: AppState) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.error('Failed to save state to localStorage:', e);
  }
};

// Initial state
const getInitialState = (): AppState => {
  const saved = loadState();
  if (saved) {
    return saved;
  }
  return {
    event: defaultEvent,
    teamMembers: defaultTeamMembers,
    contacts: defaultContacts,
    meetings: defaultMeetings,
    rooms: defaultRooms,
    emailTemplates: defaultEmailTemplates,
    swapRequests: defaultSwapRequests,
    activityFeed: defaultActivityFeed,
    currentUserId: 'tm-001' // Default to Sarah Chen for demo
  };
};

// Reducer
const appReducer = (state: AppState, action: AppAction): AppState => {
  switch (action.type) {
    case 'SET_STATE':
      return { ...state, ...action.payload };

    case 'ADD_CONTACT':
      return { ...state, contacts: [...state.contacts, action.payload] };

    case 'UPDATE_CONTACT':
      return {
        ...state,
        contacts: state.contacts.map(c =>
          c.id === action.payload.id ? action.payload : c
        )
      };

    case 'DELETE_CONTACT':
      return {
        ...state,
        contacts: state.contacts.filter(c => c.id !== action.payload)
      };

    case 'UPDATE_CONTACT_STATUS':
      return {
        ...state,
        contacts: state.contacts.map(c =>
          c.id === action.payload.id
            ? { ...c, status: action.payload.status, updatedAt: new Date().toISOString() }
            : c
        )
      };

    case 'ADD_MEETING':
      return { ...state, meetings: [...state.meetings, action.payload] };

    case 'UPDATE_MEETING':
      return {
        ...state,
        meetings: state.meetings.map(m =>
          m.id === action.payload.id ? action.payload : m
        )
      };

    case 'DELETE_MEETING':
      return {
        ...state,
        meetings: state.meetings.filter(m => m.id !== action.payload)
      };

    case 'CHECK_IN_MEETING': {
      const now = new Date().toISOString();
      return {
        ...state,
        meetings: state.meetings.map(m =>
          m.id === action.payload
            ? { ...m, status: 'running' as MeetingStatus, checkInTime: now, actualStart: now, updatedAt: now }
            : m
        )
      };
    }

    case 'COMPLETE_MEETING': {
      const now = new Date().toISOString();
      return {
        ...state,
        meetings: state.meetings.map(m =>
          m.id === action.payload.id
            ? { ...m, status: 'finished' as MeetingStatus, actualEnd: now, outcome: action.payload.outcome, updatedAt: now }
            : m
        )
      };
    }

    case 'UPDATE_ROOM_STATUS':
      return {
        ...state,
        rooms: state.rooms.map(r =>
          r.id === action.payload.id ? { ...r, status: action.payload.status } : r
        )
      };

    case 'ASSIGN_LEAD_TO_MEETING':
      return {
        ...state,
        meetings: state.meetings.map(m =>
          m.id === action.payload.meetingId
            ? { ...m, assignedLeadId: action.payload.leadId, updatedAt: new Date().toISOString() }
            : m
        )
      };

    case 'UPDATE_TEAM_MEMBER_STATUS':
      return {
        ...state,
        teamMembers: state.teamMembers.map(tm =>
          tm.id === action.payload.id ? { ...tm, status: action.payload.status } : tm
        )
      };

    case 'ADD_SWAP_REQUEST':
      return { ...state, swapRequests: [...state.swapRequests, action.payload] };

    case 'RESOLVE_SWAP_REQUEST':
      return {
        ...state,
        swapRequests: state.swapRequests.map(sr =>
          sr.id === action.payload.id
            ? {
                ...sr,
                status: action.payload.accepted ? 'accepted' : 'declined',
                acceptedById: action.payload.acceptedById,
                resolvedAt: new Date().toISOString()
              }
            : sr
        )
      };

    case 'ADD_ACTIVITY':
      return {
        ...state,
        activityFeed: [action.payload, ...state.activityFeed].slice(0, 100) // Keep last 100
      };

    case 'ADD_NOTE_TO_CONTACT': {
      const newNote = {
        id: uuidv4(),
        content: action.payload.content,
        authorId: action.payload.authorId,
        authorName: action.payload.authorName,
        createdAt: new Date().toISOString()
      };
      return {
        ...state,
        contacts: state.contacts.map(c =>
          c.id === action.payload.contactId
            ? { ...c, notes: [...c.notes, newNote], updatedAt: new Date().toISOString() }
            : c
        )
      };
    }

    case 'ADD_NOTE_TO_MEETING': {
      const newNote = {
        id: uuidv4(),
        content: action.payload.content,
        authorId: action.payload.authorId,
        authorName: action.payload.authorName,
        createdAt: new Date().toISOString()
      };
      return {
        ...state,
        meetings: state.meetings.map(m =>
          m.id === action.payload.meetingId
            ? { ...m, notes: [...m.notes, newNote], updatedAt: new Date().toISOString() }
            : m
        )
      };
    }

    default:
      return state;
  }
};

// Context
interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  // Helper functions
  getContact: (id: string) => Contact | undefined;
  getMeeting: (id: string) => Meeting | undefined;
  getRoom: (id: string) => Room | undefined;
  getTeamMember: (id: string) => TeamMember | undefined;
  getCurrentUser: () => TeamMember | undefined;
  resetToDefaults: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Provider component
export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, undefined, getInitialState);

  // Save to localStorage on state change
  useEffect(() => {
    saveState(state);
  }, [state]);

  // Helper functions
  const getContact = (id: string) => state.contacts.find(c => c.id === id);
  const getMeeting = (id: string) => state.meetings.find(m => m.id === id);
  const getRoom = (id: string) => state.rooms.find(r => r.id === id);
  const getTeamMember = (id: string) => state.teamMembers.find(tm => tm.id === id);
  const getCurrentUser = () => state.teamMembers.find(tm => tm.id === state.currentUserId);

  const resetToDefaults = () => {
    localStorage.removeItem(STORAGE_KEY);
    dispatch({
      type: 'SET_STATE',
      payload: {
        event: defaultEvent,
        teamMembers: defaultTeamMembers,
        contacts: defaultContacts,
        meetings: defaultMeetings,
        rooms: defaultRooms,
        emailTemplates: defaultEmailTemplates,
        swapRequests: defaultSwapRequests,
        activityFeed: defaultActivityFeed
      }
    });
  };

  return (
    <AppContext.Provider value={{
      state,
      dispatch,
      getContact,
      getMeeting,
      getRoom,
      getTeamMember,
      getCurrentUser,
      resetToDefaults
    }}>
      {children}
    </AppContext.Provider>
  );
}

// Hook to use the context
export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within AppProvider');
  }
  return context;
}

// Action creators
export const actions = {
  addContact: (contact: Omit<Contact, 'id' | 'createdAt' | 'updatedAt' | 'notes'>): Contact => ({
    ...contact,
    id: uuidv4(),
    notes: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }),

  addMeeting: (meeting: Omit<Meeting, 'id' | 'createdAt' | 'updatedAt' | 'notes' | 'followUpTasks'>): Meeting => ({
    ...meeting,
    id: uuidv4(),
    notes: [],
    followUpTasks: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }),

  addSwapRequest: (request: Omit<SwapRequest, 'id' | 'createdAt' | 'status'>): SwapRequest => ({
    ...request,
    id: uuidv4(),
    status: 'pending',
    createdAt: new Date().toISOString()
  }),

  addActivity: (
    type: ActivityItem['type'],
    action: string,
    description: string,
    entityId?: string,
    actorId?: string,
    actorName?: string
  ): ActivityItem => ({
    id: uuidv4(),
    type,
    action,
    description,
    entityId,
    actorId,
    actorName,
    timestamp: new Date().toISOString()
  })
};
