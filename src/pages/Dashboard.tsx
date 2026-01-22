import { useAppContext } from '../data/store';
import {
  calculateDashboardStats,
  calculatePipelineStats,
  formatTime,
  formatRelative,
  getContactStatusColor,
  getMeetingStatusColor,
  getMeetingStatusLabel,
  getRoomStatusColor,
  getRoomStatusLabel,
  getFullName,
  getActualMeetingStatus
} from '../utils/helpers';
import { Link } from 'react-router-dom';
import {
  Users,
  Calendar,
  Clock,
  TrendingUp,
  AlertCircle,
  ArrowRight,
  DoorOpen,
  UserCheck
} from 'lucide-react';

export default function Dashboard() {
  const { state, getRoom, getTeamMember } = useAppContext();
  const stats = calculateDashboardStats(state.contacts, state.meetings, state.rooms);
  const pipeline = calculatePipelineStats(state.contacts);
  const runningMeetings = state.meetings.filter(m => getActualMeetingStatus(m) === 'running');
  const upcomingMeetings = state.meetings
    .filter(m => {
      const status = getActualMeetingStatus(m);
      return status === 'incoming' || status === 'scheduled';
    })
    .sort((a, b) => new Date(a.scheduledStart).getTime() - new Date(b.scheduledStart).getTime())
    .slice(0, 5);

  // Get recent activity
  const recentActivity = state.activityFeed.slice(0, 8);

  // Get unassigned meetings
  const unassignedMeetings = state.meetings.filter(m =>
    !m.assignedLeadId && m.status !== 'finished' && m.status !== 'cancelled'
  );

  // Pending swap requests
  const pendingSwaps = state.swapRequests.filter(sr => sr.status === 'pending');

  return (
    <div className="space-y-6">
      {/* Quick Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
        <StatCard
          icon={Users}
          label="Confirmed Attendees"
          value={stats.totalConfirmedAttendees}
          subtext={`of ${state.event.targetAttendees} target`}
          color="blue"
        />
        <StatCard
          icon={Calendar}
          label="Meetings Today"
          value={stats.meetingsToday}
          subtext={`${stats.checkInsToday} checked in`}
          color="green"
        />
        <StatCard
          icon={TrendingUp}
          label="Pipeline"
          value={stats.contactsInPipeline}
          subtext="in active outreach"
          color="purple"
        />
        <StatCard
          icon={DoorOpen}
          label="Room Utilization"
          value={`${stats.roomUtilization}%`}
          subtext={`${state.rooms.filter(r => r.status === 'available').length} available`}
          color="orange"
        />
        <StatCard
          icon={UserCheck}
          label="Coverage"
          value={stats.coverageGaps}
          subtext={stats.coverageGaps > 0 ? 'gaps to fill' : 'fully covered'}
          color={stats.coverageGaps > 0 ? 'red' : 'green'}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Outreach Pipeline */}
        <div className="lg:col-span-2 card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Outreach Pipeline</h2>
            <Link to="/outreach" className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1">
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="flex items-center gap-2 mb-4">
            {Object.entries(pipeline).map(([stage, count]) => (
              <div
                key={stage}
                className={`flex-1 h-8 rounded flex items-center justify-center text-xs font-medium ${getContactStatusColor(stage as any)}`}
                title={`${stage}: ${count}`}
              >
                {count}
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <span>Identified</span>
            <ArrowRight className="w-3 h-3" />
            <span>Contacted</span>
            <ArrowRight className="w-3 h-3" />
            <span>Responded</span>
            <ArrowRight className="w-3 h-3" />
            <span>Confirmed</span>
            <ArrowRight className="w-3 h-3" />
            <span>Attended</span>
            <span className="ml-auto text-red-500">Declined</span>
          </div>

          {/* Priority Follow-ups */}
          <div className="mt-6 pt-4 border-t">
            <h3 className="text-sm font-medium text-gray-700 mb-3">Priority Follow-ups</h3>
            <div className="space-y-2">
              {state.contacts
                .filter(c => c.status === 'contacted' || c.status === 'responded')
                .slice(0, 3)
                .map(contact => (
                  <div key={contact.id} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-sm">{getFullName(contact)}</p>
                      <p className="text-xs text-gray-500">{contact.company} · {contact.title}</p>
                    </div>
                    <span className={`badge ${getContactStatusColor(contact.status)}`}>
                      {contact.status}
                    </span>
                  </div>
                ))}
            </div>
          </div>
        </div>

        {/* Live Event Status */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Live Status</h2>
            <span className="flex items-center gap-1.5 text-xs">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              Live
            </span>
          </div>

          {/* Running Now */}
          {runningMeetings.length > 0 && (
            <div className="mb-4">
              <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">Running Now</h3>
              {runningMeetings.map(meeting => {
                const room = getRoom(meeting.roomId);
                const lead = meeting.assignedLeadId ? getTeamMember(meeting.assignedLeadId) : null;
                return (
                  <div key={meeting.id} className="p-3 bg-green-50 rounded-lg border border-green-200 mb-2">
                    <p className="font-medium text-sm text-green-900">{meeting.title}</p>
                    <p className="text-xs text-green-700 mt-1">
                      {room?.name} · {lead ? getFullName(lead) : 'Unassigned'}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          {/* Upcoming */}
          <div>
            <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">Coming Up</h3>
            <div className="space-y-2">
              {upcomingMeetings.map(meeting => {
                const room = getRoom(meeting.roomId);
                return (
                  <div key={meeting.id} className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg">
                    <div className="text-center min-w-[50px]">
                      <p className="text-sm font-medium">{formatTime(meeting.scheduledStart)}</p>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{meeting.title}</p>
                      <p className="text-xs text-gray-500">{room?.name}</p>
                    </div>
                    <span className={`badge ${getMeetingStatusColor(getActualMeetingStatus(meeting))}`}>
                      {getMeetingStatusLabel(getActualMeetingStatus(meeting))}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <Link
            to="/meetings"
            className="mt-4 w-full btn btn-secondary text-center block"
          >
            View All Meetings
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Room Availability */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Room Status</h2>
            <Link to="/rooms" className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1">
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="space-y-2">
            {state.rooms.slice(0, 5).map(room => (
              <div key={room.id} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${getRoomStatusColor(room.status)}`}></div>
                  <div>
                    <p className="text-sm font-medium">{room.name}</p>
                    <p className="text-xs text-gray-500">Capacity: {room.capacity}</p>
                  </div>
                </div>
                <span className="text-xs text-gray-500">{getRoomStatusLabel(room.status)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Coverage Health */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Coverage Health</h2>
            <Link to="/coverage" className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1">
              Manage <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Team Load */}
          <div className="space-y-3 mb-4">
            {state.teamMembers.filter(tm => tm.role === 'lead').map(member => {
              const meetingCount = state.meetings.filter(m =>
                m.assignedLeadId === member.id && m.status !== 'finished' && m.status !== 'cancelled'
              ).length;
              const loadPercent = (meetingCount / member.maxMeetingsPerDay) * 100;
              return (
                <div key={member.id}>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span>{getFullName(member)}</span>
                    <span className="text-gray-500">{meetingCount}/{member.maxMeetingsPerDay}</span>
                  </div>
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        loadPercent > 90 ? 'bg-red-500' :
                        loadPercent > 70 ? 'bg-yellow-500' : 'bg-green-500'
                      }`}
                      style={{ width: `${Math.min(loadPercent, 100)}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Alerts */}
          {(unassignedMeetings.length > 0 || pendingSwaps.length > 0) && (
            <div className="pt-4 border-t">
              {unassignedMeetings.length > 0 && (
                <div className="flex items-center gap-2 text-sm text-orange-600 mb-2">
                  <AlertCircle className="w-4 h-4" />
                  {unassignedMeetings.length} meetings need coverage
                </div>
              )}
              {pendingSwaps.length > 0 && (
                <div className="flex items-center gap-2 text-sm text-blue-600">
                  <Clock className="w-4 h-4" />
                  {pendingSwaps.length} pending swap requests
                </div>
              )}
            </div>
          )}
        </div>

        {/* Activity Feed */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Activity Feed</h2>
          <div className="space-y-0">
            {recentActivity.map((activity) => (
              <div key={activity.id} className="timeline-item">
                <p className="text-sm">{activity.description}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {activity.actorName && `${activity.actorName} · `}
                  {formatRelative(activity.timestamp)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// Stat Card Component
function StatCard({
  icon: Icon,
  label,
  value,
  subtext,
  color
}: {
  icon: any;
  label: string;
  value: string | number;
  subtext: string;
  color: 'blue' | 'green' | 'purple' | 'orange' | 'red';
}) {
  const colors = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    purple: 'bg-purple-50 text-purple-600',
    orange: 'bg-orange-50 text-orange-600',
    red: 'bg-red-50 text-red-600'
  };

  return (
    <div className="card">
      <div className="flex items-center gap-3 mb-2">
        <div className={`p-2 rounded-lg ${colors[color]}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      <p className="text-sm text-gray-600">{label}</p>
      <p className="text-xs text-gray-500 mt-1">{subtext}</p>
    </div>
  );
}
