import {
  Contact, TeamMember, Meeting, Room, Event,
  EmailTemplate, ActivityItem, SwapRequest
} from '../types';

// Current Event
export const currentEvent: Event = {
  id: 'event-2026-ces',
  name: 'CES 2026',
  description: 'Consumer Electronics Show 2026 - Las Vegas',
  startDate: '2026-01-25',
  endDate: '2026-01-28',
  location: 'Las Vegas Convention Center',
  timezone: 'America/Los_Angeles',
  isActive: true,
  targetAttendees: 200,
  createdAt: '2025-10-01T00:00:00Z'
};

// Team Members
export const teamMembers: TeamMember[] = [
  {
    id: 'tm-001',
    firstName: 'Sarah',
    lastName: 'Chen',
    email: 'sarah.chen@company.com',
    role: 'lead',
    status: 'available',
    specialties: ['Enterprise Sales', 'Tech Clients', 'C-Suite Relations'],
    maxMeetingsPerDay: 8,
    currentMeetingCount: 3,
    unavailableTimes: []
  },
  {
    id: 'tm-002',
    firstName: 'Michael',
    lastName: 'Rodriguez',
    email: 'michael.rodriguez@company.com',
    role: 'lead',
    status: 'available',
    specialties: ['Media Industry', 'Consumer Products', 'Startups'],
    maxMeetingsPerDay: 8,
    currentMeetingCount: 5,
    unavailableTimes: []
  },
  {
    id: 'tm-003',
    firstName: 'Emily',
    lastName: 'Thompson',
    email: 'emily.thompson@company.com',
    role: 'lead',
    status: 'in_meeting',
    specialties: ['Healthcare', 'B2B SaaS', 'Finance'],
    maxMeetingsPerDay: 6,
    currentMeetingCount: 4,
    unavailableTimes: []
  },
  {
    id: 'tm-004',
    firstName: 'James',
    lastName: 'Park',
    email: 'james.park@company.com',
    role: 'staff',
    status: 'available',
    specialties: ['Technical Demos', 'Product Support'],
    maxMeetingsPerDay: 10,
    currentMeetingCount: 2,
    unavailableTimes: []
  },
  {
    id: 'tm-005',
    firstName: 'Lisa',
    lastName: 'Wang',
    email: 'lisa.wang@company.com',
    role: 'admin',
    status: 'available',
    specialties: ['Operations', 'Logistics'],
    maxMeetingsPerDay: 4,
    currentMeetingCount: 1,
    unavailableTimes: []
  }
];

// Contacts
export const contacts: Contact[] = [
  {
    id: 'contact-001',
    firstName: 'John',
    lastName: 'Smith',
    email: 'john.smith@adobe.com',
    phone: '+1-555-0101',
    company: 'Adobe',
    title: 'Chief Marketing Officer',
    industry: 'Technology',
    status: 'confirmed',
    priority: 'high',
    assignedLeadId: 'tm-001',
    tags: ['C-Suite', 'Key Account', 'CES 2025 Attendee'],
    notes: [
      {
        id: 'note-001',
        content: 'Very interested in AI capabilities for creative tools. Has budget for Q1.',
        authorId: 'tm-001',
        authorName: 'Sarah Chen',
        createdAt: '2026-01-15T10:00:00Z'
      }
    ],
    interests: ['AI/ML', 'Creative Technology', 'Enterprise Software'],
    currentPriorities: ['Digital transformation', 'Cost reduction'],
    potentialMeetingTopics: ['AI integration', 'Partnership opportunities'],
    lastContactDate: '2026-01-18',
    nextFollowUpDate: '2026-01-24',
    createdAt: '2026-01-10T00:00:00Z',
    updatedAt: '2026-01-18T00:00:00Z',
    eventId: 'event-2026-ces'
  },
  {
    id: 'contact-002',
    firstName: 'Maria',
    lastName: 'Garcia',
    email: 'maria.garcia@microsoft.com',
    phone: '+1-555-0102',
    company: 'Microsoft',
    title: 'VP of Product',
    industry: 'Technology',
    status: 'contacted',
    priority: 'critical',
    assignedLeadId: 'tm-001',
    tags: ['VIP', 'Enterprise', 'First Contact'],
    notes: [],
    interests: ['Cloud Computing', 'Developer Tools'],
    lastContactDate: '2026-01-20',
    createdAt: '2026-01-12T00:00:00Z',
    updatedAt: '2026-01-20T00:00:00Z',
    eventId: 'event-2026-ces'
  },
  {
    id: 'contact-003',
    firstName: 'David',
    lastName: 'Kim',
    email: 'david.kim@samsung.com',
    company: 'Samsung',
    title: 'Director of Partnerships',
    industry: 'Consumer Electronics',
    status: 'responded',
    priority: 'high',
    assignedLeadId: 'tm-002',
    tags: ['Hardware', 'Partnership Target'],
    notes: [
      {
        id: 'note-002',
        content: 'Expressed interest in joint marketing initiative.',
        authorId: 'tm-002',
        authorName: 'Michael Rodriguez',
        createdAt: '2026-01-19T14:30:00Z'
      }
    ],
    lastContactDate: '2026-01-19',
    nextFollowUpDate: '2026-01-22',
    createdAt: '2026-01-08T00:00:00Z',
    updatedAt: '2026-01-19T00:00:00Z',
    eventId: 'event-2026-ces'
  },
  {
    id: 'contact-004',
    firstName: 'Jennifer',
    lastName: 'Brown',
    email: 'jennifer.brown@netflix.com',
    company: 'Netflix',
    title: 'Head of Content Technology',
    industry: 'Media & Entertainment',
    status: 'identified',
    priority: 'medium',
    assignedLeadId: 'tm-002',
    tags: ['Media', 'Streaming'],
    notes: [],
    createdAt: '2026-01-14T00:00:00Z',
    updatedAt: '2026-01-14T00:00:00Z',
    eventId: 'event-2026-ces'
  },
  {
    id: 'contact-005',
    firstName: 'Robert',
    lastName: 'Wilson',
    email: 'robert.wilson@jpmorgan.com',
    company: 'JP Morgan',
    title: 'Managing Director, Technology',
    industry: 'Finance',
    status: 'confirmed',
    priority: 'high',
    assignedLeadId: 'tm-003',
    tags: ['Finance', 'C-Suite', 'Hot Lead'],
    notes: [
      {
        id: 'note-003',
        content: 'Looking for fintech solutions. Meeting confirmed for Day 1.',
        authorId: 'tm-003',
        authorName: 'Emily Thompson',
        createdAt: '2026-01-17T09:00:00Z'
      }
    ],
    interests: ['FinTech', 'Security', 'Automation'],
    lastContactDate: '2026-01-17',
    createdAt: '2026-01-05T00:00:00Z',
    updatedAt: '2026-01-17T00:00:00Z',
    eventId: 'event-2026-ces'
  },
  {
    id: 'contact-006',
    firstName: 'Amy',
    lastName: 'Taylor',
    email: 'amy.taylor@google.com',
    company: 'Google',
    title: 'Senior Director, Cloud',
    industry: 'Technology',
    status: 'attended',
    priority: 'high',
    assignedLeadId: 'tm-001',
    tags: ['Cloud', 'Big Tech', 'Return Visitor'],
    notes: [],
    lastContactDate: '2026-01-22',
    createdAt: '2026-01-03T00:00:00Z',
    updatedAt: '2026-01-22T00:00:00Z',
    eventId: 'event-2026-ces'
  },
  {
    id: 'contact-007',
    firstName: 'Thomas',
    lastName: 'Anderson',
    email: 'thomas.anderson@meta.com',
    company: 'Meta',
    title: 'VP of AR/VR Products',
    industry: 'Technology',
    status: 'declined',
    priority: 'medium',
    assignedLeadId: 'tm-001',
    tags: ['AR/VR', 'Social Media'],
    notes: [
      {
        id: 'note-004',
        content: 'Unable to attend due to scheduling conflict. Interested in follow-up call after event.',
        authorId: 'tm-001',
        authorName: 'Sarah Chen',
        createdAt: '2026-01-16T11:00:00Z'
      }
    ],
    lastContactDate: '2026-01-16',
    createdAt: '2026-01-07T00:00:00Z',
    updatedAt: '2026-01-16T00:00:00Z',
    eventId: 'event-2026-ces'
  },
  {
    id: 'contact-008',
    firstName: 'Rachel',
    lastName: 'Martinez',
    email: 'rachel.martinez@salesforce.com',
    company: 'Salesforce',
    title: 'Director of Strategic Partnerships',
    industry: 'Technology',
    status: 'identified',
    priority: 'medium',
    assignedLeadId: 'tm-003',
    tags: ['SaaS', 'CRM', 'Enterprise'],
    notes: [],
    createdAt: '2026-01-19T00:00:00Z',
    updatedAt: '2026-01-19T00:00:00Z',
    eventId: 'event-2026-ces'
  }
];

// Rooms
export const rooms: Room[] = [
  {
    id: 'room-001',
    name: 'Conference Room A',
    nickname: 'The Boardroom',
    capacity: 12,
    status: 'available',
    floor: 'Main Floor',
    location: 'West Wing, next to registration',
    equipment: ['Large Screen', 'Video Conferencing', 'Whiteboard', 'Presentation Clicker'],
    amenities: ['Natural Lighting', 'Soundproofing', 'Coffee Station'],
    eventId: 'event-2026-ces'
  },
  {
    id: 'room-002',
    name: 'Conference Room B',
    nickname: 'Innovation Lab',
    capacity: 8,
    status: 'occupied',
    floor: 'Main Floor',
    location: 'East Wing, near demo area',
    equipment: ['Dual Screens', 'Demo Equipment', 'Webcam'],
    amenities: ['Standing Desks Available'],
    eventId: 'event-2026-ces'
  },
  {
    id: 'room-003',
    name: 'Meeting Room 1',
    capacity: 4,
    status: 'available',
    floor: 'Main Floor',
    location: 'Central Hub, Pod A',
    equipment: ['Screen', 'Webcam'],
    amenities: [],
    eventId: 'event-2026-ces'
  },
  {
    id: 'room-004',
    name: 'Meeting Room 2',
    capacity: 4,
    status: 'reserved_soon',
    floor: 'Main Floor',
    location: 'Central Hub, Pod B',
    equipment: ['Screen', 'Webcam'],
    amenities: [],
    eventId: 'event-2026-ces'
  },
  {
    id: 'room-005',
    name: 'Executive Suite',
    nickname: 'The Penthouse',
    capacity: 6,
    status: 'available',
    floor: 'Upper Floor',
    location: 'Private area, elevator access required',
    equipment: ['Premium AV System', 'Video Conferencing', 'Presentation Tools'],
    amenities: ['Private Restroom', 'Full Catering Service', 'City View'],
    eventId: 'event-2026-ces'
  },
  {
    id: 'room-006',
    name: 'Huddle Space 1',
    capacity: 2,
    status: 'available',
    floor: 'Main Floor',
    location: 'Near entrance, quick meetings',
    equipment: ['Small Screen'],
    amenities: [],
    eventId: 'event-2026-ces'
  },
  {
    id: 'room-007',
    name: 'Large Conference Hall',
    nickname: 'The Arena',
    capacity: 30,
    status: 'needs_turnover',
    floor: 'Main Floor',
    location: 'Back of venue, separate entrance',
    equipment: ['Projector', 'PA System', 'Multiple Screens', 'Recording Equipment'],
    amenities: ['Theater Style Seating', 'Stage Area'],
    eventId: 'event-2026-ces'
  }
];

// Generate meeting times for today
const today = new Date();
const formatTime = (date: Date) => date.toISOString();

// Helper to create meeting times
const createMeetingTime = (hour: number, minute: number = 0) => {
  const date = new Date(today);
  date.setHours(hour, minute, 0, 0);
  return formatTime(date);
};

// Meetings
export const meetings: Meeting[] = [
  {
    id: 'meeting-001',
    title: 'Adobe Partnership Discussion',
    description: 'Initial discussion about AI integration partnership',
    eventId: 'event-2026-ces',
    roomId: 'room-001',
    contactIds: ['contact-001'],
    assignedLeadId: 'tm-001',
    scheduledStart: createMeetingTime(9, 0),
    scheduledEnd: createMeetingTime(9, 45),
    status: 'finished',
    checkInTime: createMeetingTime(8, 55),
    actualStart: createMeetingTime(9, 2),
    actualEnd: createMeetingTime(9, 50),
    outcome: 'deal_potential',
    notes: [
      {
        id: 'mnote-001',
        content: 'Great initial meeting. John is very interested in our AI capabilities. Requested detailed proposal.',
        authorId: 'tm-001',
        authorName: 'Sarah Chen',
        createdAt: createMeetingTime(10, 0)
      }
    ],
    followUpTasks: [
      {
        id: 'task-001',
        description: 'Send AI integration proposal to John',
        assignedToId: 'tm-001',
        dueDate: '2026-01-29',
        completed: false
      }
    ],
    createdAt: '2026-01-15T00:00:00Z',
    updatedAt: createMeetingTime(10, 0)
  },
  {
    id: 'meeting-002',
    title: 'JP Morgan Fintech Overview',
    description: 'Present fintech solutions and security features',
    eventId: 'event-2026-ces',
    roomId: 'room-005',
    contactIds: ['contact-005'],
    assignedLeadId: 'tm-003',
    scheduledStart: createMeetingTime(10, 0),
    scheduledEnd: createMeetingTime(11, 0),
    status: 'running',
    checkInTime: createMeetingTime(9, 58),
    actualStart: createMeetingTime(10, 0),
    notes: [],
    followUpTasks: [],
    createdAt: '2026-01-14T00:00:00Z',
    updatedAt: createMeetingTime(10, 0)
  },
  {
    id: 'meeting-003',
    title: 'Samsung Partnership Exploration',
    description: 'Discuss joint marketing and hardware integration',
    eventId: 'event-2026-ces',
    roomId: 'room-002',
    contactIds: ['contact-003'],
    assignedLeadId: 'tm-002',
    scheduledStart: createMeetingTime(11, 30),
    scheduledEnd: createMeetingTime(12, 15),
    status: 'incoming',
    notes: [],
    followUpTasks: [],
    createdAt: '2026-01-18T00:00:00Z',
    updatedAt: '2026-01-18T00:00:00Z'
  },
  {
    id: 'meeting-004',
    title: 'Microsoft Product Demo',
    description: 'Product demonstration for VP of Product',
    eventId: 'event-2026-ces',
    roomId: 'room-001',
    contactIds: ['contact-002'],
    assignedLeadId: 'tm-001',
    scheduledStart: createMeetingTime(14, 0),
    scheduledEnd: createMeetingTime(15, 0),
    status: 'scheduled',
    notes: [],
    followUpTasks: [],
    equipmentNeeded: ['Demo Environment', 'Large Screen'],
    createdAt: '2026-01-19T00:00:00Z',
    updatedAt: '2026-01-19T00:00:00Z'
  },
  {
    id: 'meeting-005',
    title: 'Google Cloud Discussion',
    description: 'Cloud partnership and integration opportunities',
    eventId: 'event-2026-ces',
    roomId: 'room-003',
    contactIds: ['contact-006'],
    assignedLeadId: 'tm-001',
    scheduledStart: createMeetingTime(15, 30),
    scheduledEnd: createMeetingTime(16, 0),
    status: 'scheduled',
    notes: [],
    followUpTasks: [],
    createdAt: '2026-01-20T00:00:00Z',
    updatedAt: '2026-01-20T00:00:00Z'
  },
  {
    id: 'meeting-006',
    title: 'Walk-in: Startup Demo Request',
    description: 'Unscheduled meeting with startup founder',
    eventId: 'event-2026-ces',
    roomId: 'room-006',
    contactIds: [],
    assignedLeadId: 'tm-004',
    scheduledStart: createMeetingTime(13, 0),
    scheduledEnd: createMeetingTime(13, 30),
    status: 'scheduled',
    notes: [],
    followUpTasks: [],
    createdAt: createMeetingTime(12, 45),
    updatedAt: createMeetingTime(12, 45)
  }
];

// Email Templates
export const emailTemplates: EmailTemplate[] = [
  {
    id: 'template-001',
    name: 'Initial Outreach',
    subject: 'Meeting Request at CES 2026',
    body: `Dear {{firstName}},

I hope this message finds you well. I'm reaching out from [Company] ahead of CES 2026 in Las Vegas.

We would love the opportunity to meet with you during the event to discuss {{meetingTopics}}. Your work at {{company}} in {{interests}} has been impressive, and we believe there could be valuable synergies to explore.

Would you be available for a 30-minute meeting on January 25-28? Please let me know your availability and I'll coordinate the details.

Best regards,
{{leadName}}`,
    category: 'initial',
    createdAt: '2025-12-01T00:00:00Z'
  },
  {
    id: 'template-002',
    name: 'Follow-up #1',
    subject: 'Re: Meeting Request at CES 2026',
    body: `Dear {{firstName}},

I wanted to follow up on my previous email regarding a meeting at CES 2026. I understand you have a busy schedule, but I believe a brief conversation could be mutually beneficial.

If the original dates don't work, I'm also available before or after the main event.

Looking forward to hearing from you.

Best regards,
{{leadName}}`,
    category: 'follow_up_1',
    createdAt: '2025-12-01T00:00:00Z'
  },
  {
    id: 'template-003',
    name: 'Meeting Confirmation',
    subject: 'Confirmed: Meeting at CES 2026 - {{date}} at {{time}}',
    body: `Dear {{firstName}},

This email confirms our meeting at CES 2026:

Date: {{date}}
Time: {{time}}
Location: {{roomName}}, {{roomLocation}}

I look forward to our discussion about {{meetingTopics}}.

If you need to reschedule, please let me know as soon as possible.

Best regards,
{{leadName}}`,
    category: 'confirmation',
    createdAt: '2025-12-01T00:00:00Z'
  },
  {
    id: 'template-004',
    name: 'Thank You',
    subject: 'Thank you for meeting with us at CES 2026',
    body: `Dear {{firstName}},

Thank you for taking the time to meet with us at CES 2026. It was a pleasure discussing {{meetingTopics}} with you.

As discussed, I will be following up with:
{{followUpItems}}

Please don't hesitate to reach out if you have any questions in the meantime.

Best regards,
{{leadName}}`,
    category: 'thank_you',
    createdAt: '2025-12-01T00:00:00Z'
  }
];

// Swap Requests
export const swapRequests: SwapRequest[] = [
  {
    id: 'swap-001',
    requestorId: 'tm-002',
    meetingId: 'meeting-003',
    reason: 'Running behind from previous meeting',
    urgent: true,
    status: 'pending',
    createdAt: createMeetingTime(11, 0)
  }
];

// Activity Feed
export const activityFeed: ActivityItem[] = [
  {
    id: 'activity-001',
    type: 'meeting',
    action: 'completed',
    description: 'Adobe Partnership Discussion completed - Deal potential identified',
    entityId: 'meeting-001',
    actorId: 'tm-001',
    actorName: 'Sarah Chen',
    timestamp: createMeetingTime(10, 0)
  },
  {
    id: 'activity-002',
    type: 'meeting',
    action: 'checked_in',
    description: 'JP Morgan Fintech Overview - Robert Wilson checked in',
    entityId: 'meeting-002',
    actorId: 'tm-003',
    actorName: 'Emily Thompson',
    timestamp: createMeetingTime(9, 58)
  },
  {
    id: 'activity-003',
    type: 'outreach',
    action: 'status_change',
    description: 'David Kim (Samsung) moved to Responded',
    entityId: 'contact-003',
    actorId: 'tm-002',
    actorName: 'Michael Rodriguez',
    timestamp: createMeetingTime(8, 30)
  },
  {
    id: 'activity-004',
    type: 'coverage',
    action: 'swap_requested',
    description: 'Michael Rodriguez requested coverage swap for Samsung meeting',
    entityId: 'swap-001',
    actorId: 'tm-002',
    actorName: 'Michael Rodriguez',
    timestamp: createMeetingTime(11, 0)
  },
  {
    id: 'activity-005',
    type: 'room',
    action: 'status_change',
    description: 'Large Conference Hall marked as Needs Turnover',
    entityId: 'room-007',
    actorName: 'System',
    timestamp: createMeetingTime(9, 30)
  }
];
