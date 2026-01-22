import { useState, useMemo } from 'react';
import { useAppContext } from '../data/store';
import { Room, RoomStatus } from '../types';
import {
  formatTime,
  getRoomStatusColor,
  getRoomStatusLabel,
  getRoomCapacityLabel,
  getNextAvailableSlot
} from '../utils/helpers';
import {
  Search,
  Users,
  Monitor,
  Coffee,
  MapPin,
  X,
  ChevronRight,
  Grid3X3,
  List
} from 'lucide-react';

const ROOM_STATUSES: RoomStatus[] = ['available', 'occupied', 'reserved_soon', 'needs_turnover', 'out_of_service'];
const CAPACITY_FILTERS = [
  { label: 'All Sizes', value: 'all' },
  { label: 'Small (1-4)', value: 'small', min: 1, max: 4 },
  { label: 'Medium (5-8)', value: 'medium', min: 5, max: 8 },
  { label: 'Large (9-12)', value: 'large', min: 9, max: 12 },
  { label: 'Extra Large (13+)', value: 'xl', min: 13, max: 999 }
];

export default function Rooms() {
  const { state, dispatch } = useAppContext();

  // View mode
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<RoomStatus | 'all'>('all');
  const [capacityFilter, setCapacityFilter] = useState('all');
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [equipmentFilter, _setEquipmentFilter] = useState<string[]>([]);

  // Selected room for detail
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);

  // Filtered rooms
  const filteredRooms = useMemo(() => {
    return state.rooms.filter(room => {
      // Search
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesSearch =
          room.name.toLowerCase().includes(query) ||
          room.nickname?.toLowerCase().includes(query) ||
          room.location.toLowerCase().includes(query);
        if (!matchesSearch) return false;
      }

      // Status filter
      if (statusFilter !== 'all' && room.status !== statusFilter) return false;

      // Capacity filter
      if (capacityFilter !== 'all') {
        const filter = CAPACITY_FILTERS.find(f => f.value === capacityFilter);
        if (filter && filter.min !== undefined) {
          if (room.capacity < filter.min || room.capacity > filter.max!) return false;
        }
      }

      // Equipment filter
      if (equipmentFilter.length > 0) {
        const hasAllEquipment = equipmentFilter.every(e => room.equipment.includes(e));
        if (!hasAllEquipment) return false;
      }

      return true;
    });
  }, [state.rooms, searchQuery, statusFilter, capacityFilter, equipmentFilter]);

  // Room meetings
  const getRoomMeetings = (roomId: string) => {
    const now = new Date();
    return state.meetings
      .filter(m =>
        m.roomId === roomId &&
        m.status !== 'cancelled' &&
        new Date(m.scheduledEnd) > now
      )
      .sort((a, b) => new Date(a.scheduledStart).getTime() - new Date(b.scheduledStart).getTime());
  };

  // Update room status
  const handleStatusChange = (roomId: string, newStatus: RoomStatus) => {
    dispatch({ type: 'UPDATE_ROOM_STATUS', payload: { id: roomId, status: newStatus } });
  };

  // Stats
  const stats = {
    available: state.rooms.filter(r => r.status === 'available').length,
    occupied: state.rooms.filter(r => r.status === 'occupied').length,
    total: state.rooms.length
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Rooms</h1>
          <p className="text-gray-500">Manage meeting spaces and availability</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-2xl font-bold text-green-600">{stats.available}</p>
            <p className="text-sm text-gray-500">Available Now</p>
          </div>
          <div className="w-px h-10 bg-gray-200"></div>
          <div className="text-right">
            <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
            <p className="text-sm text-gray-500">Total Rooms</p>
          </div>
        </div>
      </div>

      {/* Quick Status Overview */}
      <div className="grid grid-cols-5 gap-2">
        {ROOM_STATUSES.map(status => {
          const count = state.rooms.filter(r => r.status === status).length;
          return (
            <button
              key={status}
              onClick={() => setStatusFilter(status === statusFilter ? 'all' : status)}
              className={`p-3 rounded-lg text-center transition-all ${
                statusFilter === status ? 'ring-2 ring-blue-500' : ''
              }`}
            >
              <div className={`w-4 h-4 rounded-full mx-auto mb-2 ${getRoomStatusColor(status)}`}></div>
              <p className="text-lg font-semibold">{count}</p>
              <p className="text-xs text-gray-500">{getRoomStatusLabel(status)}</p>
            </button>
          );
        })}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex-1 min-w-[200px] max-w-md relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search rooms..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="input pl-10"
          />
        </div>

        <select
          value={capacityFilter}
          onChange={e => setCapacityFilter(e.target.value)}
          className="input w-auto"
        >
          {CAPACITY_FILTERS.map(filter => (
            <option key={filter.value} value={filter.value}>{filter.label}</option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value as RoomStatus | 'all')}
          className="input w-auto"
        >
          <option value="all">All Statuses</option>
          {ROOM_STATUSES.map(status => (
            <option key={status} value={status}>{getRoomStatusLabel(status)}</option>
          ))}
        </select>

        {/* View Toggle */}
        <div className="flex border rounded-lg overflow-hidden">
          <button
            onClick={() => setViewMode('grid')}
            className={`p-2 ${viewMode === 'grid' ? 'bg-blue-50 text-blue-600' : 'text-gray-400 hover:bg-gray-50'}`}
          >
            <Grid3X3 className="w-5 h-5" />
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`p-2 ${viewMode === 'list' ? 'bg-blue-50 text-blue-600' : 'text-gray-400 hover:bg-gray-50'}`}
          >
            <List className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Room Display */}
      <div className="flex gap-6">
        {/* Room Grid/List */}
        <div className={`flex-1 ${selectedRoom ? 'hidden lg:block' : ''}`}>
          {viewMode === 'grid' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredRooms.map(room => {
                const meetings = getRoomMeetings(room.id);
                const nextMeeting = meetings[0];
                return (
                  <div
                    key={room.id}
                    onClick={() => setSelectedRoom(room)}
                    className={`card card-hover cursor-pointer ${
                      selectedRoom?.id === room.id ? 'ring-2 ring-blue-500' : ''
                    }`}
                  >
                    {/* Status Bar */}
                    <div className={`h-1 -mx-4 -mt-4 mb-4 rounded-t-xl ${getRoomStatusColor(room.status)}`}></div>

                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="font-semibold">{room.name}</h3>
                        {room.nickname && (
                          <p className="text-sm text-gray-500">"{room.nickname}"</p>
                        )}
                      </div>
                      <span className={`badge ${
                        room.status === 'available' ? 'bg-green-100 text-green-700' :
                        room.status === 'occupied' ? 'bg-blue-100 text-blue-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {getRoomStatusLabel(room.status)}
                      </span>
                    </div>

                    <div className="flex items-center gap-4 text-sm text-gray-500 mb-3">
                      <span className="flex items-center gap-1">
                        <Users className="w-4 h-4" />
                        {room.capacity}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        {room.floor}
                      </span>
                    </div>

                    {/* Equipment Tags */}
                    <div className="flex flex-wrap gap-1 mb-3">
                      {room.equipment.slice(0, 3).map(eq => (
                        <span key={eq} className="badge bg-gray-100 text-gray-600 text-xs">{eq}</span>
                      ))}
                      {room.equipment.length > 3 && (
                        <span className="badge bg-gray-100 text-gray-600 text-xs">+{room.equipment.length - 3}</span>
                      )}
                    </div>

                    {/* Next Meeting */}
                    {nextMeeting && (
                      <div className="pt-3 border-t">
                        <p className="text-xs text-gray-500">Next Meeting</p>
                        <p className="text-sm font-medium truncate">{nextMeeting.title}</p>
                        <p className="text-xs text-gray-500">{formatTime(nextMeeting.scheduledStart)}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="card p-0 overflow-hidden">
              <table className="table">
                <thead>
                  <tr>
                    <th>Room</th>
                    <th>Status</th>
                    <th>Capacity</th>
                    <th>Location</th>
                    <th>Equipment</th>
                    <th>Next Available</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRooms.map(room => {
                    const nextSlot = getNextAvailableSlot(room, state.meetings);
                    return (
                      <tr
                        key={room.id}
                        onClick={() => setSelectedRoom(room)}
                        className={`cursor-pointer ${selectedRoom?.id === room.id ? 'bg-blue-50' : ''}`}
                      >
                        <td>
                          <div className="flex items-center gap-3">
                            <div className={`w-3 h-3 rounded-full ${getRoomStatusColor(room.status)}`}></div>
                            <div>
                              <p className="font-medium">{room.name}</p>
                              {room.nickname && <p className="text-xs text-gray-500">"{room.nickname}"</p>}
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className={`badge ${
                            room.status === 'available' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                          }`}>
                            {getRoomStatusLabel(room.status)}
                          </span>
                        </td>
                        <td>
                          <span className="flex items-center gap-1">
                            <Users className="w-4 h-4 text-gray-400" />
                            {room.capacity}
                          </span>
                        </td>
                        <td className="text-gray-500">{room.location}</td>
                        <td>
                          <div className="flex gap-1">
                            {room.equipment.slice(0, 2).map(eq => (
                              <span key={eq} className="badge bg-gray-100 text-gray-600 text-xs">{eq}</span>
                            ))}
                            {room.equipment.length > 2 && (
                              <span className="badge bg-gray-100 text-gray-600 text-xs">+{room.equipment.length - 2}</span>
                            )}
                          </div>
                        </td>
                        <td className="text-gray-500">
                          {nextSlot ? formatTime(nextSlot) : 'Now'}
                        </td>
                        <td>
                          <ChevronRight className="w-4 h-4 text-gray-400" />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Room Detail Panel */}
        {selectedRoom && (
          <div className="w-full lg:w-96 card animate-slide-in">
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className={`inline-block w-4 h-4 rounded-full mr-2 ${getRoomStatusColor(selectedRoom.status)}`}></div>
                <span className="text-sm text-gray-500">{getRoomStatusLabel(selectedRoom.status)}</span>
                <h3 className="font-semibold text-lg mt-1">{selectedRoom.name}</h3>
                {selectedRoom.nickname && (
                  <p className="text-gray-500">"{selectedRoom.nickname}"</p>
                )}
              </div>
              <button
                onClick={() => setSelectedRoom(null)}
                className="p-1 text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Info */}
            <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg mb-4">
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wider">Capacity</p>
                <p className="font-semibold text-lg">{selectedRoom.capacity} people</p>
                <p className="text-sm text-gray-500">{getRoomCapacityLabel(selectedRoom.capacity)}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wider">Location</p>
                <p className="font-medium">{selectedRoom.floor}</p>
                <p className="text-sm text-gray-500">{selectedRoom.location}</p>
              </div>
            </div>

            {/* Status Control */}
            <div className="mb-4">
              <label className="text-xs text-gray-500 uppercase tracking-wider">Room Status</label>
              <select
                value={selectedRoom.status}
                onChange={e => handleStatusChange(selectedRoom.id, e.target.value as RoomStatus)}
                className="input mt-1"
              >
                {ROOM_STATUSES.map(status => (
                  <option key={status} value={status}>{getRoomStatusLabel(status)}</option>
                ))}
              </select>
            </div>

            {/* Equipment */}
            <div className="mb-4">
              <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Equipment</p>
              <div className="flex flex-wrap gap-2">
                {selectedRoom.equipment.map(eq => (
                  <span key={eq} className="badge bg-blue-50 text-blue-700">
                    <Monitor className="w-3 h-3 mr-1" />
                    {eq}
                  </span>
                ))}
              </div>
            </div>

            {/* Amenities */}
            {selectedRoom.amenities.length > 0 && (
              <div className="mb-4">
                <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Amenities</p>
                <div className="flex flex-wrap gap-2">
                  {selectedRoom.amenities.map(am => (
                    <span key={am} className="badge bg-green-50 text-green-700">
                      <Coffee className="w-3 h-3 mr-1" />
                      {am}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Today's Schedule */}
            <div className="border-t pt-4">
              <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Today's Schedule</p>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {getRoomMeetings(selectedRoom.id).length === 0 ? (
                  <p className="text-sm text-gray-500 italic">No meetings scheduled</p>
                ) : (
                  getRoomMeetings(selectedRoom.id).map(meeting => (
                    <div key={meeting.id} className="p-2 bg-gray-50 rounded-lg">
                      <div className="flex items-center justify-between">
                        <p className="font-medium text-sm truncate">{meeting.title}</p>
                        <span className={`badge text-xs ${
                          meeting.status === 'running' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                        }`}>
                          {meeting.status === 'running' ? 'Now' : formatTime(meeting.scheduledStart)}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        {formatTime(meeting.scheduledStart)} - {formatTime(meeting.scheduledEnd)}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
