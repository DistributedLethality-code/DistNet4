import { useState, useMemo } from 'react';
import { useAppContext, actions } from '../data/store';
import { TeamMember } from '../types';
import {
  formatTime,
  getTeamMemberStatusColor,
  getFullName,
  getInitials,
  getMeetingStatusColor,
  getMeetingStatusLabel,
  getActualMeetingStatus
} from '../utils/helpers';
import {
  AlertCircle,
  CheckCircle,
  XCircle,
  ChevronRight,
  X,
  ArrowLeftRight
} from 'lucide-react';

export default function Coverage() {
  const { state, dispatch, getRoom, getMeeting, getTeamMember, getCurrentUser } = useAppContext();
  const currentUser = getCurrentUser();

  // Selected team member
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);

  // Swap modal
  const [showSwapModal, setShowSwapModal] = useState(false);
  const [swapMeetingId, setSwapMeetingId] = useState<string | null>(null);
  const [swapReason, setSwapReason] = useState('');

  // Get meetings for a team member
  const getMemberMeetings = (memberId: string) => {
    return state.meetings
      .filter(m =>
        m.assignedLeadId === memberId &&
        m.status !== 'cancelled' &&
        m.status !== 'finished'
      )
      .sort((a, b) => new Date(a.scheduledStart).getTime() - new Date(b.scheduledStart).getTime());
  };

  // Get unassigned meetings
  const unassignedMeetings = useMemo(() => {
    return state.meetings.filter(m =>
      !m.assignedLeadId &&
      m.status !== 'cancelled' &&
      m.status !== 'finished'
    ).sort((a, b) => new Date(a.scheduledStart).getTime() - new Date(b.scheduledStart).getTime());
  }, [state.meetings]);

  // Get pending swap requests
  const pendingSwaps = state.swapRequests.filter(sr => sr.status === 'pending');

  // Calculate team member load
  const getMemberLoad = (member: TeamMember) => {
    const meetingCount = getMemberMeetings(member.id).length;
    return {
      count: meetingCount,
      percent: Math.round((meetingCount / member.maxMeetingsPerDay) * 100)
    };
  };

  // Assign lead to meeting
  const handleAssignLead = (meetingId: string, leadId: string) => {
    dispatch({ type: 'ASSIGN_LEAD_TO_MEETING', payload: { meetingId, leadId } });
    dispatch({
      type: 'ADD_ACTIVITY',
      payload: actions.addActivity(
        'coverage',
        'assigned',
        `${getFullName(getTeamMember(leadId)!)} assigned to meeting`,
        meetingId,
        currentUser?.id,
        currentUser ? getFullName(currentUser) : undefined
      )
    });
  };

  // Request swap
  const handleRequestSwap = () => {
    if (!swapMeetingId || !swapReason.trim() || !currentUser) return;

    const newSwap = actions.addSwapRequest({
      requestorId: currentUser.id,
      meetingId: swapMeetingId,
      reason: swapReason.trim(),
      urgent: true
    });

    dispatch({ type: 'ADD_SWAP_REQUEST', payload: newSwap });
    dispatch({
      type: 'ADD_ACTIVITY',
      payload: actions.addActivity(
        'coverage',
        'swap_requested',
        `${getFullName(currentUser)} requested coverage swap`,
        swapMeetingId,
        currentUser.id,
        getFullName(currentUser)
      )
    });

    setShowSwapModal(false);
    setSwapMeetingId(null);
    setSwapReason('');
  };

  // Accept swap
  const handleAcceptSwap = (swapId: string) => {
    const swap = state.swapRequests.find(sr => sr.id === swapId);
    if (!swap || !currentUser) return;

    dispatch({
      type: 'RESOLVE_SWAP_REQUEST',
      payload: { id: swapId, accepted: true, acceptedById: currentUser.id }
    });
    dispatch({
      type: 'ASSIGN_LEAD_TO_MEETING',
      payload: { meetingId: swap.meetingId, leadId: currentUser.id }
    });
    dispatch({
      type: 'ADD_ACTIVITY',
      payload: actions.addActivity(
        'coverage',
        'swap_accepted',
        `${getFullName(currentUser)} accepted coverage swap`,
        swap.meetingId,
        currentUser.id,
        getFullName(currentUser)
      )
    });
  };

  // Decline swap
  const handleDeclineSwap = (swapId: string) => {
    dispatch({
      type: 'RESOLVE_SWAP_REQUEST',
      payload: { id: swapId, accepted: false }
    });
  };

  // Stats
  const stats = {
    totalMeetings: state.meetings.filter(m => m.status !== 'cancelled' && m.status !== 'finished').length,
    unassigned: unassignedMeetings.length,
    pendingSwaps: pendingSwaps.length,
    fullyBooked: state.teamMembers.filter(tm => getMemberLoad(tm).percent >= 100).length
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Coverage</h1>
          <p className="text-gray-500">Manage team assignments and coverage swaps</p>
        </div>
        <div className="flex items-center gap-6">
          {stats.unassigned > 0 && (
            <div className="flex items-center gap-2 text-orange-600">
              <AlertCircle className="w-5 h-5" />
              <span className="font-medium">{stats.unassigned} unassigned</span>
            </div>
          )}
          {stats.pendingSwaps > 0 && (
            <div className="flex items-center gap-2 text-blue-600">
              <ArrowLeftRight className="w-5 h-5" />
              <span className="font-medium">{stats.pendingSwaps} pending swaps</span>
            </div>
          )}
        </div>
      </div>

      {/* Pending Swap Requests */}
      {pendingSwaps.length > 0 && (
        <div className="card border-l-4 border-l-blue-500">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <ArrowLeftRight className="w-5 h-5 text-blue-600" />
            Pending Swap Requests
          </h2>
          <div className="space-y-3">
            {pendingSwaps.map(swap => {
              const meeting = getMeeting(swap.meetingId);
              const requestor = getTeamMember(swap.requestorId);
              const room = meeting ? getRoom(meeting.roomId) : null;
              if (!meeting || !requestor) return null;

              return (
                <div key={swap.id} className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                  <div>
                    <p className="font-medium">{meeting.title}</p>
                    <p className="text-sm text-gray-600">
                      {formatTime(meeting.scheduledStart)} · {room?.name}
                    </p>
                    <p className="text-sm text-blue-700 mt-1">
                      <span className="font-medium">{getFullName(requestor)}</span> requested swap: "{swap.reason}"
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleDeclineSwap(swap.id)}
                      className="btn btn-secondary btn-sm"
                    >
                      <XCircle className="w-4 h-4" />
                      Decline
                    </button>
                    <button
                      onClick={() => handleAcceptSwap(swap.id)}
                      className="btn btn-primary btn-sm"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Accept
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Unassigned Meetings Alert */}
      {unassignedMeetings.length > 0 && (
        <div className="card border-l-4 border-l-orange-500">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-orange-600" />
            Meetings Needing Coverage ({unassignedMeetings.length})
          </h2>
          <div className="space-y-2">
            {unassignedMeetings.map(meeting => {
              const room = getRoom(meeting.roomId);
              return (
                <div key={meeting.id} className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                  <div>
                    <p className="font-medium">{meeting.title}</p>
                    <p className="text-sm text-gray-600">
                      {formatTime(meeting.scheduledStart)} · {room?.name}
                    </p>
                  </div>
                  <select
                    className="input w-auto text-sm"
                    defaultValue=""
                    onChange={e => {
                      if (e.target.value) handleAssignLead(meeting.id, e.target.value);
                    }}
                  >
                    <option value="">Assign to...</option>
                    {state.teamMembers
                      .filter(tm => tm.role === 'lead')
                      .map(tm => (
                        <option key={tm.id} value={tm.id}>
                          {getFullName(tm)} ({getMemberLoad(tm).count}/{tm.maxMeetingsPerDay})
                        </option>
                      ))
                    }
                  </select>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Team Coverage Grid */}
      <div className="flex gap-6">
        {/* Team Members List */}
        <div className={`flex-1 ${selectedMember ? 'hidden lg:block' : ''}`}>
          <div className="card">
            <h2 className="text-lg font-semibold mb-4">Team Coverage</h2>
            <div className="space-y-4">
              {state.teamMembers.filter(tm => tm.role === 'lead').map(member => {
                const load = getMemberLoad(member);
                const meetings = getMemberMeetings(member.id);
                const isSelected = selectedMember?.id === member.id;

                return (
                  <div
                    key={member.id}
                    onClick={() => setSelectedMember(member)}
                    className={`p-4 rounded-lg border cursor-pointer transition-all ${
                      isSelected ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      {/* Avatar */}
                      <div className="relative">
                        <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center text-gray-700 font-medium">
                          {getInitials(member)}
                        </div>
                        <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white ${getTeamMemberStatusColor(member.status)}`}></div>
                      </div>

                      {/* Info */}
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h3 className="font-medium">{getFullName(member)}</h3>
                          <span className="text-sm text-gray-500">{load.count}/{member.maxMeetingsPerDay} meetings</span>
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${
                                load.percent > 90 ? 'bg-red-500' :
                                load.percent > 70 ? 'bg-yellow-500' : 'bg-green-500'
                              }`}
                              style={{ width: `${Math.min(load.percent, 100)}%` }}
                            ></div>
                          </div>
                          <span className="text-xs text-gray-500">{load.percent}%</span>
                        </div>
                        {/* Specialties */}
                        <div className="flex gap-1 mt-2">
                          {member.specialties.slice(0, 2).map(s => (
                            <span key={s} className="badge bg-gray-100 text-gray-600 text-xs">{s}</span>
                          ))}
                        </div>
                      </div>

                      <ChevronRight className="w-5 h-5 text-gray-400" />
                    </div>

                    {/* Today's Meetings Preview */}
                    {meetings.length > 0 && (
                      <div className="mt-3 pt-3 border-t flex gap-2 overflow-x-auto">
                        {meetings.slice(0, 4).map(meeting => (
                          <div key={meeting.id} className="flex-shrink-0 px-2 py-1 bg-white rounded border text-xs">
                            <span className="font-medium">{formatTime(meeting.scheduledStart)}</span>
                            <span className="text-gray-400 mx-1">·</span>
                            <span className="text-gray-600 truncate max-w-[100px] inline-block align-bottom">
                              {meeting.title}
                            </span>
                          </div>
                        ))}
                        {meetings.length > 4 && (
                          <div className="flex-shrink-0 px-2 py-1 bg-gray-100 rounded text-xs text-gray-600">
                            +{meetings.length - 4} more
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Team Member Detail Panel */}
        {selectedMember && (
          <div className="w-full lg:w-96 card animate-slide-in">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-14 h-14 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 text-xl font-bold">
                    {getInitials(selectedMember)}
                  </div>
                  <div className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-2 border-white ${getTeamMemberStatusColor(selectedMember.status)}`}></div>
                </div>
                <div>
                  <h3 className="font-semibold text-lg">{getFullName(selectedMember)}</h3>
                  <p className="text-sm text-gray-500 capitalize">{selectedMember.role}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedMember(null)}
                className="p-1 text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Load Stats */}
            <div className="p-4 bg-gray-50 rounded-lg mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600">Today's Load</span>
                <span className="font-medium">
                  {getMemberLoad(selectedMember).count} / {selectedMember.maxMeetingsPerDay} meetings
                </span>
              </div>
              <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    getMemberLoad(selectedMember).percent > 90 ? 'bg-red-500' :
                    getMemberLoad(selectedMember).percent > 70 ? 'bg-yellow-500' : 'bg-green-500'
                  }`}
                  style={{ width: `${Math.min(getMemberLoad(selectedMember).percent, 100)}%` }}
                ></div>
              </div>
            </div>

            {/* Specialties */}
            <div className="mb-4">
              <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Specialties</p>
              <div className="flex flex-wrap gap-2">
                {selectedMember.specialties.map(s => (
                  <span key={s} className="badge bg-blue-50 text-blue-700">{s}</span>
                ))}
              </div>
            </div>

            {/* Assigned Meetings */}
            <div className="border-t pt-4">
              <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Assigned Meetings</p>
              <div className="space-y-2 max-h-80 overflow-y-auto">
                {getMemberMeetings(selectedMember.id).length === 0 ? (
                  <p className="text-sm text-gray-500 italic">No meetings assigned</p>
                ) : (
                  getMemberMeetings(selectedMember.id).map(meeting => {
                    const room = getRoom(meeting.roomId);
                    const actualStatus = getActualMeetingStatus(meeting);
                    return (
                      <div key={meeting.id} className="p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-medium text-sm">{formatTime(meeting.scheduledStart)}</span>
                          <span className={`badge text-xs ${getMeetingStatusColor(actualStatus)}`}>
                            {getMeetingStatusLabel(actualStatus)}
                          </span>
                        </div>
                        <p className="text-sm truncate">{meeting.title}</p>
                        <p className="text-xs text-gray-500">{room?.name}</p>
                        {selectedMember.id === currentUser?.id && actualStatus !== 'running' && (
                          <button
                            onClick={() => {
                              setSwapMeetingId(meeting.id);
                              setShowSwapModal(true);
                            }}
                            className="mt-2 text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1"
                          >
                            <ArrowLeftRight className="w-3 h-3" />
                            Request Swap
                          </button>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Swap Request Modal */}
      {showSwapModal && swapMeetingId && (
        <div className="modal-overlay" onClick={() => setShowSwapModal(false)}>
          <div className="modal-content p-6" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-semibold mb-4">Request Coverage Swap</h3>
            <p className="text-gray-600 mb-4">
              Meeting: <strong>{getMeeting(swapMeetingId)?.title}</strong>
            </p>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">Reason for swap</label>
              <textarea
                value={swapReason}
                onChange={e => setSwapReason(e.target.value)}
                placeholder="e.g., Running late from previous meeting, scheduling conflict..."
                className="input h-24 resize-none"
                autoFocus
              />
            </div>
            <div className="flex gap-2">
              <button onClick={() => setShowSwapModal(false)} className="flex-1 btn btn-secondary">
                Cancel
              </button>
              <button
                onClick={handleRequestSwap}
                disabled={!swapReason.trim()}
                className="flex-1 btn btn-primary"
              >
                Request Swap
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
