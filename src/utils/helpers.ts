import { format, formatDistanceToNow, isToday, isTomorrow, addMinutes, differenceInMinutes, parseISO } from 'date-fns';
import { Contact, Meeting, Room, ContactStatus, MeetingStatus, RoomStatus, TeamMemberStatus, DashboardStats, PipelineStats } from '../types';

// Date formatting helpers
export const formatDate = (date: string | Date) => format(new Date(date), 'MMM d, yyyy');
export const formatTime = (date: string | Date) => format(new Date(date), 'h:mm a');
export const formatDateTime = (date: string | Date) => format(new Date(date), 'MMM d, yyyy h:mm a');
export const formatRelative = (date: string | Date) => formatDistanceToNow(new Date(date), { addSuffix: true });

export const getTimeUntil = (date: string | Date): string => {
  const target = new Date(date);
  const now = new Date();
  const minutes = differenceInMinutes(target, now);

  if (minutes < 0) return 'Started';
  if (minutes === 0) return 'Now';
  if (minutes < 60) return `${minutes} min`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
  return format(target, 'MMM d');
};

export const isDateToday = (date: string | Date) => isToday(new Date(date));
export const isDateTomorrow = (date: string | Date) => isTomorrow(new Date(date));

// Status color helpers
export const getContactStatusColor = (status: ContactStatus): string => {
  const colors: Record<ContactStatus, string> = {
    identified: 'bg-gray-100 text-gray-700',
    contacted: 'bg-blue-100 text-blue-700',
    responded: 'bg-purple-100 text-purple-700',
    confirmed: 'bg-green-100 text-green-700',
    attended: 'bg-emerald-100 text-emerald-700',
    declined: 'bg-red-100 text-red-700'
  };
  return colors[status];
};

export const getMeetingStatusColor = (status: MeetingStatus): string => {
  const colors: Record<MeetingStatus, string> = {
    scheduled: 'bg-gray-100 text-gray-700',
    incoming: 'bg-blue-100 text-blue-700',
    running: 'bg-green-100 text-green-700 animate-pulse',
    finished: 'bg-slate-100 text-slate-600',
    no_show: 'bg-red-100 text-red-700',
    cancelled: 'bg-orange-100 text-orange-700'
  };
  return colors[status];
};

export const getRoomStatusColor = (status: RoomStatus): string => {
  const colors: Record<RoomStatus, string> = {
    available: 'bg-green-500',
    occupied: 'bg-blue-500',
    reserved_soon: 'bg-yellow-500',
    needs_turnover: 'bg-orange-500',
    out_of_service: 'bg-gray-500'
  };
  return colors[status];
};

export const getTeamMemberStatusColor = (status: TeamMemberStatus): string => {
  const colors: Record<TeamMemberStatus, string> = {
    available: 'bg-green-500',
    in_meeting: 'bg-blue-500',
    at_capacity: 'bg-yellow-500',
    fully_booked: 'bg-red-500',
    unavailable: 'bg-gray-500'
  };
  return colors[status];
};

export const getPriorityColor = (priority: string): string => {
  const colors: Record<string, string> = {
    low: 'bg-gray-100 text-gray-600',
    medium: 'bg-blue-100 text-blue-600',
    high: 'bg-orange-100 text-orange-600',
    critical: 'bg-red-100 text-red-600'
  };
  return colors[priority] || colors.low;
};

// Status labels
export const getContactStatusLabel = (status: ContactStatus): string => {
  const labels: Record<ContactStatus, string> = {
    identified: 'Identified',
    contacted: 'Contacted',
    responded: 'Responded',
    confirmed: 'Confirmed',
    attended: 'Attended',
    declined: 'Declined'
  };
  return labels[status];
};

export const getMeetingStatusLabel = (status: MeetingStatus): string => {
  const labels: Record<MeetingStatus, string> = {
    scheduled: 'Scheduled',
    incoming: 'Incoming',
    running: 'In Progress',
    finished: 'Completed',
    no_show: 'No Show',
    cancelled: 'Cancelled'
  };
  return labels[status];
};

export const getRoomStatusLabel = (status: RoomStatus): string => {
  const labels: Record<RoomStatus, string> = {
    available: 'Available',
    occupied: 'Occupied',
    reserved_soon: 'Reserved Soon',
    needs_turnover: 'Needs Turnover',
    out_of_service: 'Out of Service'
  };
  return labels[status];
};

// Calculate statistics
export const calculateDashboardStats = (
  contacts: Contact[],
  meetings: Meeting[],
  rooms: Room[]
): DashboardStats => {
  const today = new Date();
  const todayStr = format(today, 'yyyy-MM-dd');

  const todayMeetings = meetings.filter(m =>
    format(parseISO(m.scheduledStart), 'yyyy-MM-dd') === todayStr
  );

  const thisWeekMeetings = meetings.filter(m => {
    const meetingDate = parseISO(m.scheduledStart);
    const weekFromNow = addMinutes(today, 7 * 24 * 60);
    return meetingDate >= today && meetingDate <= weekFromNow;
  });

  const confirmedAttendees = contacts.filter(c =>
    c.status === 'confirmed' || c.status === 'attended'
  ).length;

  const inPipeline = contacts.filter(c =>
    c.status !== 'declined' && c.status !== 'attended'
  ).length;

  const occupiedRooms = rooms.filter(r =>
    r.status === 'occupied' || r.status === 'reserved_soon'
  ).length;

  const checkIns = todayMeetings.filter(m => m.checkInTime).length;
  const noShows = todayMeetings.filter(m => m.status === 'no_show').length;

  return {
    totalConfirmedAttendees: confirmedAttendees,
    totalScheduledMeetings: meetings.length,
    meetingsToday: todayMeetings.length,
    meetingsThisWeek: thisWeekMeetings.length,
    activeOutreachCampaigns: 1, // Simplified
    contactsInPipeline: inPipeline,
    roomUtilization: Math.round((occupiedRooms / rooms.length) * 100),
    coverageGaps: meetings.filter(m => !m.assignedLeadId && m.status !== 'finished' && m.status !== 'cancelled').length,
    checkInsToday: checkIns,
    noShowsToday: noShows
  };
};

export const calculatePipelineStats = (contacts: Contact[]): PipelineStats => {
  return {
    identified: contacts.filter(c => c.status === 'identified').length,
    contacted: contacts.filter(c => c.status === 'contacted').length,
    responded: contacts.filter(c => c.status === 'responded').length,
    confirmed: contacts.filter(c => c.status === 'confirmed').length,
    attended: contacts.filter(c => c.status === 'attended').length,
    declined: contacts.filter(c => c.status === 'declined').length
  };
};

// Meeting time calculations
export const getMeetingDuration = (meeting: Meeting): number => {
  const start = parseISO(meeting.scheduledStart);
  const end = parseISO(meeting.scheduledEnd);
  return differenceInMinutes(end, start);
};

export const isMeetingIncoming = (meeting: Meeting): boolean => {
  const now = new Date();
  const start = parseISO(meeting.scheduledStart);
  const minutesUntil = differenceInMinutes(start, now);
  return minutesUntil > 0 && minutesUntil <= 120; // Within 2 hours
};

export const shouldMeetingBeRunning = (meeting: Meeting): boolean => {
  const now = new Date();
  const start = parseISO(meeting.scheduledStart);
  const end = parseISO(meeting.scheduledEnd);
  return now >= start && now <= end;
};

// Get meeting status dynamically
export const getActualMeetingStatus = (meeting: Meeting): MeetingStatus => {
  if (meeting.status === 'finished' || meeting.status === 'cancelled' || meeting.status === 'no_show') {
    return meeting.status;
  }

  if (meeting.checkInTime || meeting.status === 'running') {
    return 'running';
  }

  if (isMeetingIncoming(meeting)) {
    return 'incoming';
  }

  return 'scheduled';
};

// Room availability helpers
export const isRoomAvailableAt = (
  room: Room,
  meetings: Meeting[],
  startTime: Date,
  endTime: Date
): boolean => {
  const roomMeetings = meetings.filter(m =>
    m.roomId === room.id &&
    m.status !== 'cancelled' &&
    m.status !== 'no_show'
  );

  for (const meeting of roomMeetings) {
    const mStart = parseISO(meeting.scheduledStart);
    const mEnd = parseISO(meeting.scheduledEnd);

    // Check for overlap
    if (startTime < mEnd && endTime > mStart) {
      return false;
    }
  }

  return true;
};

export const getNextAvailableSlot = (
  room: Room,
  meetings: Meeting[],
  fromTime: Date = new Date()
): Date | null => {
  const roomMeetings = meetings
    .filter(m =>
      m.roomId === room.id &&
      m.status !== 'cancelled' &&
      m.status !== 'no_show' &&
      parseISO(m.scheduledEnd) > fromTime
    )
    .sort((a, b) => parseISO(a.scheduledStart).getTime() - parseISO(b.scheduledStart).getTime());

  if (roomMeetings.length === 0) {
    return fromTime;
  }

  // Check if available now
  const firstMeeting = roomMeetings[0];
  if (parseISO(firstMeeting.scheduledStart) > fromTime) {
    return fromTime;
  }

  // Find gap or return end of last meeting
  for (let i = 0; i < roomMeetings.length - 1; i++) {
    const endOfCurrent = parseISO(roomMeetings[i].scheduledEnd);
    const startOfNext = parseISO(roomMeetings[i + 1].scheduledStart);

    if (differenceInMinutes(startOfNext, endOfCurrent) >= 30) {
      return endOfCurrent;
    }
  }

  // Return end of last meeting
  return parseISO(roomMeetings[roomMeetings.length - 1].scheduledEnd);
};

// Team member workload
export const getTeamMemberMeetingCount = (
  memberId: string,
  meetings: Meeting[],
  date: Date = new Date()
): number => {
  const dateStr = format(date, 'yyyy-MM-dd');
  return meetings.filter(m =>
    m.assignedLeadId === memberId &&
    format(parseISO(m.scheduledStart), 'yyyy-MM-dd') === dateStr &&
    m.status !== 'cancelled'
  ).length;
};

// Name helpers
export const getFullName = (entity: { firstName: string; lastName: string }) =>
  `${entity.firstName} ${entity.lastName}`;

export const getInitials = (entity: { firstName: string; lastName: string }) =>
  `${entity.firstName[0]}${entity.lastName[0]}`.toUpperCase();

// Capacity helpers
export const getRoomCapacityLabel = (capacity: number): string => {
  if (capacity <= 2) return 'Phone Booth';
  if (capacity <= 4) return 'Small';
  if (capacity <= 8) return 'Medium';
  if (capacity <= 12) return 'Large';
  return 'Extra Large';
};

export const getRoomCapacityIcon = (capacity: number): string => {
  if (capacity <= 2) return '1-2';
  if (capacity <= 4) return '3-4';
  if (capacity <= 8) return '5-8';
  if (capacity <= 12) return '9-12';
  return '13+';
};
