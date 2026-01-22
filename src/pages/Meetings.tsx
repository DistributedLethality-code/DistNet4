import { useState, useMemo } from 'react';
import { useAppContext, actions } from '../data/store';
import { Meeting, MeetingStatus, MeetingOutcome } from '../types';
import {
  formatTime,
  formatDate,
  formatRelative,
  getMeetingStatusColor,
  getMeetingStatusLabel,
  getMeetingDuration,
  getActualMeetingStatus,
  getFullName,
  getInitials,
  getTimeUntil
} from '../utils/helpers';
import {
  Search,
  Clock,
  MapPin,
  User,
  Users,
  CheckCircle,
  XCircle,
  Calendar,
  ChevronRight,
  X,
  Star
} from 'lucide-react';

const MEETING_STATUSES: MeetingStatus[] = ['scheduled', 'incoming', 'running', 'finished', 'no_show', 'cancelled'];
const OUTCOMES: { value: MeetingOutcome; label: string }[] = [
  { value: 'deal_potential', label: 'Deal Potential' },
  { value: 'future_opportunity', label: 'Future Opportunity' },
  { value: 'relationship_strengthened', label: 'Relationship Strengthened' },
  { value: 'no_fit', label: 'No Fit' },
  { value: 'pending', label: 'Pending Review' }
];

export default function Meetings() {
  const { state, dispatch, getContact, getRoom, getTeamMember, getCurrentUser } = useAppContext();
  const currentUser = getCurrentUser();

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<MeetingStatus | 'all'>('all');
  const [dateFilter, setDateFilter] = useState<'today' | 'tomorrow' | 'all'>('today');

  // Selected meeting for detail view
  const [selectedMeeting, setSelectedMeeting] = useState<Meeting | null>(null);

  // Modals
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [showOutcomeModal, setShowOutcomeModal] = useState(false);
  const [noteText, setNoteText] = useState('');

  // Filtered and sorted meetings
  const filteredMeetings = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dayAfter = new Date(tomorrow);
    dayAfter.setDate(dayAfter.getDate() + 1);

    return state.meetings
      .filter(meeting => {
        const meetingDate = new Date(meeting.scheduledStart);
        meetingDate.setHours(0, 0, 0, 0);

        // Date filter
        if (dateFilter === 'today' && meetingDate.getTime() !== today.getTime()) return false;
        if (dateFilter === 'tomorrow' && meetingDate.getTime() !== tomorrow.getTime()) return false;

        // Status filter
        const actualStatus = getActualMeetingStatus(meeting);
        if (statusFilter !== 'all' && actualStatus !== statusFilter) return false;

        // Search
        if (searchQuery) {
          const query = searchQuery.toLowerCase();
          const room = getRoom(meeting.roomId);
          const contacts = meeting.contactIds.map(id => getContact(id)).filter(Boolean);
          const matchesSearch =
            meeting.title.toLowerCase().includes(query) ||
            room?.name.toLowerCase().includes(query) ||
            contacts.some(c => c && (
              c.firstName.toLowerCase().includes(query) ||
              c.lastName.toLowerCase().includes(query) ||
              c.company.toLowerCase().includes(query)
            ));
          if (!matchesSearch) return false;
        }

        return true;
      })
      .sort((a, b) => new Date(a.scheduledStart).getTime() - new Date(b.scheduledStart).getTime());
  }, [state.meetings, searchQuery, statusFilter, dateFilter, getRoom, getContact]);

  // Group meetings by status for quick view
  const runningMeetings = filteredMeetings.filter(m => getActualMeetingStatus(m) === 'running');
  const incomingMeetings = filteredMeetings.filter(m => getActualMeetingStatus(m) === 'incoming');

  // Handle check-in
  const handleCheckIn = (meetingId: string) => {
    dispatch({ type: 'CHECK_IN_MEETING', payload: meetingId });
    dispatch({
      type: 'ADD_ACTIVITY',
      payload: actions.addActivity(
        'meeting',
        'checked_in',
        `Meeting checked in: ${state.meetings.find(m => m.id === meetingId)?.title}`,
        meetingId,
        currentUser?.id,
        currentUser ? getFullName(currentUser) : undefined
      )
    });
  };

  // Handle complete meeting
  const handleCompleteMeeting = (meetingId: string, outcome: MeetingOutcome) => {
    dispatch({ type: 'COMPLETE_MEETING', payload: { id: meetingId, outcome } });
    setShowOutcomeModal(false);
    setSelectedMeeting(null);
    dispatch({
      type: 'ADD_ACTIVITY',
      payload: actions.addActivity(
        'meeting',
        'completed',
        `Meeting completed: ${state.meetings.find(m => m.id === meetingId)?.title}`,
        meetingId,
        currentUser?.id,
        currentUser ? getFullName(currentUser) : undefined
      )
    });
  };

  // Handle add note
  const handleAddNote = () => {
    if (!selectedMeeting || !noteText.trim() || !currentUser) return;
    dispatch({
      type: 'ADD_NOTE_TO_MEETING',
      payload: {
        meetingId: selectedMeeting.id,
        content: noteText.trim(),
        authorId: currentUser.id,
        authorName: getFullName(currentUser)
      }
    });
    setNoteText('');
    setShowNoteModal(false);
  };

  // Handle mark as no-show
  const handleNoShow = (meetingId: string) => {
    const meeting = state.meetings.find(m => m.id === meetingId);
    if (!meeting) return;
    dispatch({
      type: 'UPDATE_MEETING',
      payload: { ...meeting, status: 'no_show', updatedAt: new Date().toISOString() }
    });
    dispatch({
      type: 'ADD_ACTIVITY',
      payload: actions.addActivity(
        'meeting',
        'no_show',
        `No-show: ${meeting.title}`,
        meetingId,
        currentUser?.id,
        currentUser ? getFullName(currentUser) : undefined
      )
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Meetings</h1>
          <p className="text-gray-500">Track meetings, check-ins, and outcomes</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-500">Current Time</p>
          <p className="text-xl font-semibold">{formatTime(new Date())}</p>
        </div>
      </div>

      {/* Quick Status Cards */}
      {(runningMeetings.length > 0 || incomingMeetings.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Running Now */}
          {runningMeetings.length > 0 && (
            <div className="card border-l-4 border-l-green-500">
              <h3 className="text-sm font-medium text-green-700 uppercase tracking-wider mb-3 flex items-center gap-2">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                Running Now ({runningMeetings.length})
              </h3>
              <div className="space-y-2">
                {runningMeetings.map(meeting => {
                  const room = getRoom(meeting.roomId);
                  return (
                    <div
                      key={meeting.id}
                      onClick={() => setSelectedMeeting(meeting)}
                      className="p-3 bg-green-50 rounded-lg cursor-pointer hover:bg-green-100 transition-colors"
                    >
                      <p className="font-medium">{meeting.title}</p>
                      <div className="flex items-center gap-4 mt-1 text-sm text-green-700">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {room?.name}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          Until {formatTime(meeting.scheduledEnd)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Coming Up */}
          {incomingMeetings.length > 0 && (
            <div className="card border-l-4 border-l-blue-500">
              <h3 className="text-sm font-medium text-blue-700 uppercase tracking-wider mb-3 flex items-center gap-2">
                <Clock className="w-4 h-4" />
                Coming Up ({incomingMeetings.length})
              </h3>
              <div className="space-y-2">
                {incomingMeetings.slice(0, 3).map(meeting => {
                  const room = getRoom(meeting.roomId);
                  return (
                    <div
                      key={meeting.id}
                      onClick={() => setSelectedMeeting(meeting)}
                      className="p-3 bg-blue-50 rounded-lg cursor-pointer hover:bg-blue-100 transition-colors flex items-center justify-between"
                    >
                      <div>
                        <p className="font-medium">{meeting.title}</p>
                        <p className="text-sm text-blue-700">{room?.name}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-blue-700">{getTimeUntil(meeting.scheduledStart)}</p>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCheckIn(meeting.id);
                          }}
                          className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                        >
                          Check In
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex-1 min-w-[200px] max-w-md relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search meetings..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="input pl-10"
          />
        </div>

        <div className="flex gap-2">
          {(['today', 'tomorrow', 'all'] as const).map(d => (
            <button
              key={d}
              onClick={() => setDateFilter(d)}
              className={`btn btn-sm ${dateFilter === d ? 'btn-primary' : 'btn-secondary'}`}
            >
              {d === 'today' ? 'Today' : d === 'tomorrow' ? 'Tomorrow' : 'All'}
            </button>
          ))}
        </div>

        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value as MeetingStatus | 'all')}
          className="input w-auto"
        >
          <option value="all">All Statuses</option>
          {MEETING_STATUSES.map(status => (
            <option key={status} value={status}>{getMeetingStatusLabel(status)}</option>
          ))}
        </select>
      </div>

      {/* Meeting List & Detail View */}
      <div className="flex gap-6">
        {/* Meeting List */}
        <div className={`flex-1 ${selectedMeeting ? 'hidden lg:block' : ''}`}>
          <div className="space-y-2">
            {filteredMeetings.length === 0 ? (
              <div className="card text-center py-12">
                <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No meetings found</p>
              </div>
            ) : (
              filteredMeetings.map(meeting => {
                const room = getRoom(meeting.roomId);
                const lead = meeting.assignedLeadId ? getTeamMember(meeting.assignedLeadId) : null;
                const contacts = meeting.contactIds.map(id => getContact(id)).filter(Boolean);
                const actualStatus = getActualMeetingStatus(meeting);

                return (
                  <div
                    key={meeting.id}
                    onClick={() => setSelectedMeeting(meeting)}
                    className={`card card-hover cursor-pointer flex items-center gap-4 ${
                      selectedMeeting?.id === meeting.id ? 'ring-2 ring-blue-500' : ''
                    } ${actualStatus === 'running' ? 'border-l-4 border-l-green-500' : ''}`}
                  >
                    {/* Time */}
                    <div className="text-center min-w-[80px]">
                      <p className="text-lg font-semibold">{formatTime(meeting.scheduledStart)}</p>
                      <p className="text-xs text-gray-500">{getMeetingDuration(meeting)} min</p>
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-medium truncate">{meeting.title}</h3>
                        <span className={`badge ${getMeetingStatusColor(actualStatus)}`}>
                          {getMeetingStatusLabel(actualStatus)}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {room?.name || 'No room'}
                        </span>
                        {lead && (
                          <span className="flex items-center gap-1">
                            <User className="w-3 h-3" />
                            {getFullName(lead)}
                          </span>
                        )}
                        {contacts.length > 0 && (
                          <span className="flex items-center gap-1">
                            <Users className="w-3 h-3" />
                            {contacts.map(c => c!.company).join(', ')}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2">
                      {actualStatus === 'incoming' && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCheckIn(meeting.id);
                          }}
                          className="btn btn-success btn-sm"
                        >
                          <CheckCircle className="w-4 h-4" />
                          Check In
                        </button>
                      )}
                      {actualStatus === 'running' && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedMeeting(meeting);
                            setShowOutcomeModal(true);
                          }}
                          className="btn btn-primary btn-sm"
                        >
                          Complete
                        </button>
                      )}
                      <ChevronRight className="w-4 h-4 text-gray-400" />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Meeting Detail Panel */}
        {selectedMeeting && (
          <div className="w-full lg:w-[400px] card animate-slide-in">
            <div className="flex items-start justify-between mb-4">
              <div>
                <span className={`badge ${getMeetingStatusColor(getActualMeetingStatus(selectedMeeting))}`}>
                  {getMeetingStatusLabel(getActualMeetingStatus(selectedMeeting))}
                </span>
                <h3 className="font-semibold text-lg mt-2">{selectedMeeting.title}</h3>
                {selectedMeeting.description && (
                  <p className="text-sm text-gray-500 mt-1">{selectedMeeting.description}</p>
                )}
              </div>
              <button
                onClick={() => setSelectedMeeting(null)}
                className="p-1 text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Time & Location */}
            <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg mb-4">
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wider">Time</p>
                <p className="font-medium">{formatTime(selectedMeeting.scheduledStart)} - {formatTime(selectedMeeting.scheduledEnd)}</p>
                <p className="text-sm text-gray-500">{formatDate(selectedMeeting.scheduledStart)}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wider">Location</p>
                <p className="font-medium">{getRoom(selectedMeeting.roomId)?.name || 'No room'}</p>
                <p className="text-sm text-gray-500">{getRoom(selectedMeeting.roomId)?.location || ''}</p>
              </div>
            </div>

            {/* Assigned Lead */}
            {selectedMeeting.assignedLeadId && (
              <div className="mb-4">
                <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Assigned Lead</p>
                <div className="flex items-center gap-3 p-2 bg-blue-50 rounded-lg">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 font-medium">
                    {getInitials(getTeamMember(selectedMeeting.assignedLeadId)!)}
                  </div>
                  <div>
                    <p className="font-medium">{getFullName(getTeamMember(selectedMeeting.assignedLeadId)!)}</p>
                    <p className="text-sm text-gray-500">{getTeamMember(selectedMeeting.assignedLeadId)?.role}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Attendees */}
            {selectedMeeting.contactIds.length > 0 && (
              <div className="mb-4">
                <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Attendees</p>
                <div className="space-y-2">
                  {selectedMeeting.contactIds.map(id => {
                    const contact = getContact(id);
                    if (!contact) return null;
                    return (
                      <div key={id} className="flex items-center gap-3 p-2 bg-gray-50 rounded-lg">
                        <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center text-gray-600 font-medium">
                          {getInitials(contact)}
                        </div>
                        <div>
                          <p className="font-medium">{getFullName(contact)}</p>
                          <p className="text-sm text-gray-500">{contact.title} @ {contact.company}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Check-in Info */}
            {selectedMeeting.checkInTime && (
              <div className="mb-4 p-3 bg-green-50 rounded-lg">
                <div className="flex items-center gap-2 text-green-700">
                  <CheckCircle className="w-4 h-4" />
                  <span className="font-medium">Checked in at {formatTime(selectedMeeting.checkInTime)}</span>
                </div>
              </div>
            )}

            {/* Outcome */}
            {selectedMeeting.outcome && (
              <div className="mb-4">
                <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Meeting Outcome</p>
                <div className="flex items-center gap-2 p-3 bg-purple-50 rounded-lg">
                  <Star className="w-4 h-4 text-purple-600" />
                  <span className="font-medium text-purple-700">
                    {OUTCOMES.find(o => o.value === selectedMeeting.outcome)?.label}
                  </span>
                </div>
              </div>
            )}

            {/* Notes */}
            <div className="border-t pt-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs text-gray-500 uppercase tracking-wider">Notes</p>
                <button
                  onClick={() => setShowNoteModal(true)}
                  className="text-sm text-blue-600 hover:text-blue-700"
                >
                  + Add Note
                </button>
              </div>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {selectedMeeting.notes.length === 0 ? (
                  <p className="text-sm text-gray-500 italic">No notes yet</p>
                ) : (
                  selectedMeeting.notes.map(note => (
                    <div key={note.id} className="p-2 bg-gray-50 rounded text-sm">
                      <p>{note.content}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {note.authorName} · {formatRelative(note.createdAt)}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2 mt-4 pt-4 border-t">
              {getActualMeetingStatus(selectedMeeting) === 'incoming' && (
                <>
                  <button
                    onClick={() => handleCheckIn(selectedMeeting.id)}
                    className="flex-1 btn btn-success flex items-center justify-center gap-2"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Check In
                  </button>
                  <button
                    onClick={() => handleNoShow(selectedMeeting.id)}
                    className="btn btn-danger flex items-center justify-center gap-2"
                  >
                    <XCircle className="w-4 h-4" />
                    No Show
                  </button>
                </>
              )}
              {getActualMeetingStatus(selectedMeeting) === 'running' && (
                <button
                  onClick={() => setShowOutcomeModal(true)}
                  className="flex-1 btn btn-primary flex items-center justify-center gap-2"
                >
                  <CheckCircle className="w-4 h-4" />
                  Complete Meeting
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Add Note Modal */}
      {showNoteModal && selectedMeeting && (
        <div className="modal-overlay" onClick={() => setShowNoteModal(false)}>
          <div className="modal-content p-6" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-semibold mb-4">Add Meeting Note</h3>
            <textarea
              value={noteText}
              onChange={e => setNoteText(e.target.value)}
              placeholder="Enter your note..."
              className="input h-32 resize-none"
              autoFocus
            />
            <div className="flex gap-2 mt-4">
              <button onClick={() => setShowNoteModal(false)} className="flex-1 btn btn-secondary">
                Cancel
              </button>
              <button onClick={handleAddNote} className="flex-1 btn btn-primary">
                Save Note
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Outcome Modal */}
      {showOutcomeModal && selectedMeeting && (
        <div className="modal-overlay" onClick={() => setShowOutcomeModal(false)}>
          <div className="modal-content p-6" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-semibold mb-4">Complete Meeting</h3>
            <p className="text-gray-600 mb-4">How did the meeting go?</p>
            <div className="space-y-2">
              {OUTCOMES.map(outcome => (
                <button
                  key={outcome.value}
                  onClick={() => handleCompleteMeeting(selectedMeeting.id, outcome.value)}
                  className="w-full p-3 text-left rounded-lg border hover:bg-gray-50 transition-colors"
                >
                  {outcome.label}
                </button>
              ))}
            </div>
            <button onClick={() => setShowOutcomeModal(false)} className="w-full btn btn-secondary mt-4">
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
