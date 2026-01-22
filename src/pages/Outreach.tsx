import { useState, useMemo } from 'react';
import { useAppContext, actions } from '../data/store';
import { Contact, ContactStatus, Priority } from '../types';
import {
  formatDate,
  formatRelative,
  getContactStatusColor,
  getContactStatusLabel,
  getPriorityColor,
  getFullName,
  getInitials,
  calculatePipelineStats
} from '../utils/helpers';
import {
  Search,
  Plus,
  Mail,
  Phone,
  Linkedin,
  Building2,
  ChevronRight,
  X,
  ArrowRight,
  Clock
} from 'lucide-react';

const STATUSES: ContactStatus[] = ['identified', 'contacted', 'responded', 'confirmed', 'attended', 'declined'];
const PRIORITIES: Priority[] = ['critical', 'high', 'medium', 'low'];

export default function Outreach() {
  const { state, dispatch, getTeamMember, getCurrentUser } = useAppContext();
  const currentUser = getCurrentUser();

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<ContactStatus | 'all'>('all');
  const [priorityFilter, setPriorityFilter] = useState<Priority | 'all'>('all');
  const [showMyContacts, setShowMyContacts] = useState(false);

  // Selected contact for detail view
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);

  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [noteText, setNoteText] = useState('');

  // Pipeline stats
  const pipeline = calculatePipelineStats(state.contacts);

  // Filtered contacts
  const filteredContacts = useMemo(() => {
    return state.contacts.filter(contact => {
      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesSearch =
          contact.firstName.toLowerCase().includes(query) ||
          contact.lastName.toLowerCase().includes(query) ||
          contact.email.toLowerCase().includes(query) ||
          contact.company.toLowerCase().includes(query);
        if (!matchesSearch) return false;
      }

      // Status filter
      if (statusFilter !== 'all' && contact.status !== statusFilter) return false;

      // Priority filter
      if (priorityFilter !== 'all' && contact.priority !== priorityFilter) return false;

      // My contacts filter
      if (showMyContacts && contact.assignedLeadId !== currentUser?.id) return false;

      return true;
    });
  }, [state.contacts, searchQuery, statusFilter, priorityFilter, showMyContacts, currentUser]);

  // Update contact status
  const handleStatusChange = (contactId: string, newStatus: ContactStatus) => {
    dispatch({ type: 'UPDATE_CONTACT_STATUS', payload: { id: contactId, status: newStatus } });
    dispatch({
      type: 'ADD_ACTIVITY',
      payload: actions.addActivity(
        'outreach',
        'status_change',
        `${getFullName(state.contacts.find(c => c.id === contactId)!)} moved to ${getContactStatusLabel(newStatus)}`,
        contactId,
        currentUser?.id,
        currentUser ? getFullName(currentUser) : undefined
      )
    });
  };

  // Add note to contact
  const handleAddNote = () => {
    if (!selectedContact || !noteText.trim() || !currentUser) return;

    dispatch({
      type: 'ADD_NOTE_TO_CONTACT',
      payload: {
        contactId: selectedContact.id,
        content: noteText.trim(),
        authorId: currentUser.id,
        authorName: getFullName(currentUser)
      }
    });
    setNoteText('');
    setShowNoteModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Outreach</h1>
          <p className="text-gray-500">Manage contacts and track outreach progress</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="btn btn-primary flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Add Contact
        </button>
      </div>

      {/* Pipeline Overview */}
      <div className="card">
        <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-4">Pipeline Overview</h2>
        <div className="flex items-stretch gap-2">
          {STATUSES.filter(s => s !== 'declined').map((status, idx) => (
            <div key={status} className="flex-1 flex items-center">
              <button
                onClick={() => setStatusFilter(status === statusFilter ? 'all' : status)}
                className={`flex-1 p-4 rounded-lg text-center transition-all ${
                  statusFilter === status ? 'ring-2 ring-blue-500' : ''
                } ${getContactStatusColor(status)}`}
              >
                <p className="text-2xl font-bold">{pipeline[status]}</p>
                <p className="text-xs mt-1 capitalize">{status}</p>
              </button>
              {idx < 4 && <ArrowRight className="w-4 h-4 text-gray-300 mx-1 flex-shrink-0" />}
            </div>
          ))}
          <div className="w-px bg-gray-200 mx-2"></div>
          <button
            onClick={() => setStatusFilter(statusFilter === 'declined' ? 'all' : 'declined')}
            className={`p-4 rounded-lg text-center transition-all ${
              statusFilter === 'declined' ? 'ring-2 ring-blue-500' : ''
            } ${getContactStatusColor('declined')}`}
          >
            <p className="text-2xl font-bold">{pipeline.declined}</p>
            <p className="text-xs mt-1">Declined</p>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex-1 min-w-[200px] max-w-md relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search contacts..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="input pl-10"
          />
        </div>

        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value as ContactStatus | 'all')}
          className="input w-auto"
        >
          <option value="all">All Statuses</option>
          {STATUSES.map(status => (
            <option key={status} value={status}>{getContactStatusLabel(status)}</option>
          ))}
        </select>

        <select
          value={priorityFilter}
          onChange={e => setPriorityFilter(e.target.value as Priority | 'all')}
          className="input w-auto"
        >
          <option value="all">All Priorities</option>
          {PRIORITIES.map(priority => (
            <option key={priority} value={priority} className="capitalize">{priority}</option>
          ))}
        </select>

        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={showMyContacts}
            onChange={e => setShowMyContacts(e.target.checked)}
            className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          />
          <span className="text-sm text-gray-700">My Contacts Only</span>
        </label>
      </div>

      {/* Contact List & Detail View */}
      <div className="flex gap-6">
        {/* Contact List */}
        <div className={`flex-1 ${selectedContact ? 'hidden lg:block' : ''}`}>
          <div className="card p-0 overflow-hidden">
            <table className="table">
              <thead>
                <tr>
                  <th>Contact</th>
                  <th>Company</th>
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Assigned To</th>
                  <th>Last Contact</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filteredContacts.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-8 text-gray-500">
                      No contacts found
                    </td>
                  </tr>
                ) : (
                  filteredContacts.map(contact => {
                    const lead = getTeamMember(contact.assignedLeadId);
                    return (
                      <tr
                        key={contact.id}
                        onClick={() => setSelectedContact(contact)}
                        className={`cursor-pointer ${selectedContact?.id === contact.id ? 'bg-blue-50' : ''}`}
                      >
                        <td>
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-gray-600 font-medium">
                              {getInitials(contact)}
                            </div>
                            <div>
                              <p className="font-medium">{getFullName(contact)}</p>
                              <p className="text-xs text-gray-500">{contact.title}</p>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div className="flex items-center gap-2">
                            <Building2 className="w-4 h-4 text-gray-400" />
                            {contact.company}
                          </div>
                        </td>
                        <td>
                          <span className={`badge ${getContactStatusColor(contact.status)}`}>
                            {getContactStatusLabel(contact.status)}
                          </span>
                        </td>
                        <td>
                          <span className={`badge ${getPriorityColor(contact.priority)}`}>
                            {contact.priority}
                          </span>
                        </td>
                        <td>
                          {lead ? getFullName(lead) : '-'}
                        </td>
                        <td className="text-gray-500">
                          {contact.lastContactDate ? formatDate(contact.lastContactDate) : '-'}
                        </td>
                        <td>
                          <ChevronRight className="w-4 h-4 text-gray-400" />
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Contact Detail Panel */}
        {selectedContact && (
          <div className="w-full lg:w-96 card animate-slide-in">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 text-xl font-bold">
                  {getInitials(selectedContact)}
                </div>
                <div>
                  <h3 className="font-semibold text-lg">{getFullName(selectedContact)}</h3>
                  <p className="text-sm text-gray-500">{selectedContact.title}</p>
                  <p className="text-sm text-gray-600">{selectedContact.company}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedContact(null)}
                className="p-1 text-gray-400 hover:text-gray-600 lg:hidden"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Contact Actions */}
            <div className="flex gap-2 mb-4">
              <a href={`mailto:${selectedContact.email}`} className="flex-1 btn btn-secondary btn-sm flex items-center justify-center gap-1">
                <Mail className="w-4 h-4" />
                Email
              </a>
              {selectedContact.phone && (
                <a href={`tel:${selectedContact.phone}`} className="flex-1 btn btn-secondary btn-sm flex items-center justify-center gap-1">
                  <Phone className="w-4 h-4" />
                  Call
                </a>
              )}
              {selectedContact.linkedinUrl && (
                <a href={selectedContact.linkedinUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
                  <Linkedin className="w-4 h-4" />
                </a>
              )}
            </div>

            {/* Status Update */}
            <div className="mb-4">
              <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">Status</label>
              <select
                value={selectedContact.status}
                onChange={e => handleStatusChange(selectedContact.id, e.target.value as ContactStatus)}
                className="input mt-1"
              >
                {STATUSES.map(status => (
                  <option key={status} value={status}>{getContactStatusLabel(status)}</option>
                ))}
              </select>
            </div>

            {/* Tags */}
            {selectedContact.tags.length > 0 && (
              <div className="mb-4">
                <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">Tags</label>
                <div className="flex flex-wrap gap-1 mt-1">
                  {selectedContact.tags.map(tag => (
                    <span key={tag} className="badge bg-gray-100 text-gray-700">{tag}</span>
                  ))}
                </div>
              </div>
            )}

            {/* Interests */}
            {selectedContact.interests && selectedContact.interests.length > 0 && (
              <div className="mb-4">
                <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">Interests</label>
                <div className="flex flex-wrap gap-1 mt-1">
                  {selectedContact.interests.map(interest => (
                    <span key={interest} className="badge bg-blue-50 text-blue-700">{interest}</span>
                  ))}
                </div>
              </div>
            )}

            {/* Follow-up */}
            {selectedContact.nextFollowUpDate && (
              <div className="mb-4 p-3 bg-yellow-50 rounded-lg">
                <div className="flex items-center gap-2 text-yellow-800">
                  <Clock className="w-4 h-4" />
                  <span className="text-sm font-medium">Follow-up: {formatDate(selectedContact.nextFollowUpDate)}</span>
                </div>
              </div>
            )}

            {/* Notes */}
            <div className="border-t pt-4">
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">Notes</label>
                <button
                  onClick={() => setShowNoteModal(true)}
                  className="text-sm text-blue-600 hover:text-blue-700"
                >
                  + Add Note
                </button>
              </div>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {selectedContact.notes.length === 0 ? (
                  <p className="text-sm text-gray-500 italic">No notes yet</p>
                ) : (
                  selectedContact.notes.map(note => (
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
          </div>
        )}
      </div>

      {/* Add Note Modal */}
      {showNoteModal && selectedContact && (
        <div className="modal-overlay" onClick={() => setShowNoteModal(false)}>
          <div className="modal-content p-6" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-semibold mb-4">Add Note for {getFullName(selectedContact)}</h3>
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

      {/* Add Contact Modal (Simplified) */}
      {showAddModal && (
        <AddContactModal
          onClose={() => setShowAddModal(false)}
          onAdd={(contact) => {
            dispatch({ type: 'ADD_CONTACT', payload: contact });
            setShowAddModal(false);
          }}
          teamMembers={state.teamMembers}
          eventId={state.event.id}
        />
      )}
    </div>
  );
}

// Add Contact Modal Component
function AddContactModal({
  onClose,
  onAdd,
  teamMembers,
  eventId
}: {
  onClose: () => void;
  onAdd: (contact: Contact) => void;
  teamMembers: any[];
  eventId: string;
}) {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    company: '',
    title: '',
    industry: '',
    priority: 'medium' as Priority,
    assignedLeadId: teamMembers[0]?.id || ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newContact = actions.addContact({
      ...formData,
      status: 'identified',
      tags: [],
      eventId
    });
    onAdd(newContact);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content p-6" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Add New Contact</h3>
          <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">First Name *</label>
              <input
                type="text"
                required
                value={formData.firstName}
                onChange={e => setFormData({ ...formData, firstName: e.target.value })}
                className="input"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Last Name *</label>
              <input
                type="text"
                required
                value={formData.lastName}
                onChange={e => setFormData({ ...formData, lastName: e.target.value })}
                className="input"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={e => setFormData({ ...formData, email: e.target.value })}
              className="input"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Company *</label>
              <input
                type="text"
                required
                value={formData.company}
                onChange={e => setFormData({ ...formData, company: e.target.value })}
                className="input"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={e => setFormData({ ...formData, title: e.target.value })}
                className="input"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Industry</label>
              <input
                type="text"
                value={formData.industry}
                onChange={e => setFormData({ ...formData, industry: e.target.value })}
                className="input"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={e => setFormData({ ...formData, phone: e.target.value })}
                className="input"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
              <select
                value={formData.priority}
                onChange={e => setFormData({ ...formData, priority: e.target.value as Priority })}
                className="input"
              >
                {PRIORITIES.map(p => (
                  <option key={p} value={p} className="capitalize">{p}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Assigned Lead</label>
              <select
                value={formData.assignedLeadId}
                onChange={e => setFormData({ ...formData, assignedLeadId: e.target.value })}
                className="input"
              >
                {teamMembers.filter(tm => tm.role === 'lead').map(tm => (
                  <option key={tm.id} value={tm.id}>{getFullName(tm)}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex gap-2 pt-4">
            <button type="button" onClick={onClose} className="flex-1 btn btn-secondary">
              Cancel
            </button>
            <button type="submit" className="flex-1 btn btn-primary">
              Add Contact
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
