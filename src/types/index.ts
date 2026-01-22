// Core Types for Project Monarch

export type ContactStatus = 'identified' | 'contacted' | 'responded' | 'confirmed' | 'attended' | 'declined';
export type MeetingStatus = 'scheduled' | 'incoming' | 'running' | 'finished' | 'no_show' | 'cancelled';
export type RoomStatus = 'available' | 'occupied' | 'reserved_soon' | 'needs_turnover' | 'out_of_service';
export type TeamMemberStatus = 'available' | 'in_meeting' | 'at_capacity' | 'fully_booked' | 'unavailable';
export type Priority = 'low' | 'medium' | 'high' | 'critical';
export type MeetingOutcome = 'deal_potential' | 'future_opportunity' | 'relationship_strengthened' | 'no_fit' | 'pending';

// Contact/Attendee for Outreach
export interface Contact {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  company: string;
  title: string;
  industry: string;
  linkedinUrl?: string;
  photoUrl?: string;
  status: ContactStatus;
  priority: Priority;
  assignedLeadId: string;
  tags: string[];
  notes: Note[];
  interests?: string[];
  currentPriorities?: string[];
  potentialMeetingTopics?: string[];
  lastContactDate?: string;
  nextFollowUpDate?: string;
  createdAt: string;
  updatedAt: string;
  eventId: string;
}

export interface Note {
  id: string;
  content: string;
  authorId: string;
  authorName: string;
  createdAt: string;
}

// Team Member for Coverage
export interface TeamMember {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: 'lead' | 'staff' | 'admin';
  status: TeamMemberStatus;
  photoUrl?: string;
  specialties: string[];
  maxMeetingsPerDay: number;
  currentMeetingCount: number;
  unavailableTimes: UnavailableTime[];
}

export interface UnavailableTime {
  id: string;
  startTime: string;
  endTime: string;
  reason?: string;
  recurring?: boolean;
}

// Meeting
export interface Meeting {
  id: string;
  title: string;
  description?: string;
  eventId: string;
  roomId: string;
  contactIds: string[];
  assignedLeadId?: string;
  scheduledStart: string;
  scheduledEnd: string;
  actualStart?: string;
  actualEnd?: string;
  status: MeetingStatus;
  checkInTime?: string;
  outcome?: MeetingOutcome;
  notes: Note[];
  followUpTasks: FollowUpTask[];
  equipmentNeeded?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface FollowUpTask {
  id: string;
  description: string;
  assignedToId: string;
  dueDate: string;
  completed: boolean;
  completedAt?: string;
}

// Room
export interface Room {
  id: string;
  name: string;
  nickname?: string;
  capacity: number;
  status: RoomStatus;
  floor: string;
  location: string;
  equipment: string[];
  amenities: string[];
  photoUrl?: string;
  qrCode?: string;
  eventId: string;
}

// Event (tentpole event)
export interface Event {
  id: string;
  name: string;
  description?: string;
  startDate: string;
  endDate: string;
  location: string;
  timezone: string;
  isActive: boolean;
  targetAttendees: number;
  createdAt: string;
}

// Outreach Email Template
export interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  body: string;
  category: 'initial' | 'follow_up_1' | 'follow_up_2' | 'confirmation' | 'thank_you';
  createdAt: string;
}

// Coverage Swap Request
export interface SwapRequest {
  id: string;
  requestorId: string;
  meetingId: string;
  targetMemberId?: string;
  reason: string;
  urgent: boolean;
  status: 'pending' | 'accepted' | 'declined';
  acceptedById?: string;
  createdAt: string;
  resolvedAt?: string;
}

// Activity Feed Item
export interface ActivityItem {
  id: string;
  type: 'outreach' | 'meeting' | 'coverage' | 'room' | 'system';
  action: string;
  description: string;
  entityId?: string;
  actorId?: string;
  actorName?: string;
  timestamp: string;
}

// Dashboard Stats
export interface DashboardStats {
  totalConfirmedAttendees: number;
  totalScheduledMeetings: number;
  meetingsToday: number;
  meetingsThisWeek: number;
  activeOutreachCampaigns: number;
  contactsInPipeline: number;
  roomUtilization: number;
  coverageGaps: number;
  checkInsToday: number;
  noShowsToday: number;
}

// Outreach Pipeline Stats
export interface PipelineStats {
  identified: number;
  contacted: number;
  responded: number;
  confirmed: number;
  attended: number;
  declined: number;
}

// Filter/Sort Options
export interface ContactFilters {
  status?: ContactStatus[];
  industry?: string[];
  priority?: Priority[];
  assignedLeadId?: string;
  tags?: string[];
  searchQuery?: string;
}

export interface MeetingFilters {
  status?: MeetingStatus[];
  roomId?: string;
  leadId?: string;
  date?: string;
  searchQuery?: string;
}
