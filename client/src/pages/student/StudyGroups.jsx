import React, { useState, useEffect, useContext } from 'react';
import { AppContext } from '../../context/AppContext';
import axios from 'axios';
import { toast } from 'react-toastify';
import DashboardSidebar from '../../components/students/DashboardSidebar';

// CreateGroupModal component
const CreateGroupModal = ({ onClose, onCreate }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg max-w-md w-full p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Create Study Group</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Group Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
              rows="3"
            />
          </div>
          <div className="flex justify-end space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={() => onCreate({ name, description })}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              Create Group
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// StudyGroups component
const StudyGroups = () => {
  const { backendUrl, getToken, userData } = useContext(AppContext);
  const [groups, setGroups] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [messageInterval, setMessageInterval] = useState(null);
  const [showAdminMenu, setShowAdminMenu] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);
  const [showMembersPanel, setShowMembersPanel] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editedGroup, setEditedGroup] = useState({ name: '', description: '' });
  const [showMembersSidebar, setShowMembersSidebar] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [joinGroupId, setJoinGroupId] = useState('');
  const [showInvitesModal, setShowInvitesModal] = useState(false);
  const [invitations, setInvitations] = useState([]);
  const [relevantGroups, setRelevantGroups] = useState([]);
  
  // Fetch user's groups
  useEffect(() => {
    fetchGroups();
  }, []);

  const fetchGroups = async () => {
    try {
      setIsLoading(true);
      const token = await getToken();
      const { data } = await axios.get(`${backendUrl}/api/study-groups`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      console.log('Fetched groups:', data); // Debug log
      
      if (data.success) {
        setGroups(data.groups);
      } else {
        toast.error(data.message || 'Failed to fetch groups');
      }
    } catch (error) {
      console.error('Fetch groups error:', error);
      toast.error(error.response?.data?.message || 'Failed to fetch study groups');
    } finally {
      setIsLoading(false);
    }
  };

  const createGroup = async (groupData) => {
    try {
      if (!groupData.name || !groupData.description) {
        toast.error('Name and description are required');
        return;
      }

      const token = await getToken();
      const { data } = await axios.post(
        `${backendUrl}/api/study-groups`,
        groupData,
        { 
          headers: { 
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          } 
        }
      );
      
      if (data.success) {
        setGroups(prevGroups => [...prevGroups, data.group]);
        setShowCreateModal(false);
        toast.success('Group created successfully');
      }
    } catch (error) {
      console.error('Create group error:', error);
      toast.error(error.response?.data?.message || 'Failed to create group');
    }
  };

  const fetchMessages = async (groupId) => {
    try {
      const token = await getToken();
      const { data } = await axios.get(
        `${backendUrl}/api/study-groups/${groupId}/messages`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      if (data.success) {
        setMessages(data.messages);
      }
    } catch (error) {
      toast.error('Failed to fetch messages');
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim()) return;
    
    try {
      const token = await getToken();
      await axios.post(
        `${backendUrl}/api/study-groups/${selectedGroup._id}/messages`,
        { content: newMessage },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setNewMessage('');
    } catch (error) {
      toast.error('Failed to send message');
    }
  };

  const handleGroupSelect = (group) => {
    setSelectedGroup(group);
    // Clear any existing interval
    if (messageInterval) {
      clearInterval(messageInterval);
    }
    
    // Fetch messages immediately
    fetchMessages(group._id);
    
    // Set up periodic message fetching every 3 seconds
    const intervalId = setInterval(() => {
      fetchMessages(group._id);
    }, 3000);
    
    setMessageInterval(intervalId);
  };

  // Clean up interval on unmount or group change
  useEffect(() => {
    return () => {
      if (messageInterval) {
        clearInterval(messageInterval);
      }
    };
  }, [messageInterval]);

  const makeAdmin = async (memberId) => {
    try {
      const token = await getToken();
      const { data } = await axios.post(
        `${backendUrl}/api/study-groups/add-admin`,
        { 
          groupId: selectedGroup._id,
          userId: memberId 
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (data.success) {
        setSelectedGroup(data.group);
        toast.success('Admin added successfully');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add admin');
    }
  };

  const removeAdmin = async (adminId) => {
    try {
      const token = await getToken();
      const { data } = await axios.post(
        `${backendUrl}/api/study-groups/remove-admin`,
        { 
          groupId: selectedGroup._id,
          userId: adminId 
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (data.success) {
        setSelectedGroup(data.group);
        toast.success('Admin removed successfully');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to remove admin');
    }
  };

  const removeMember = async (memberId) => {
    try {
      if (!selectedGroup) {
        toast.error('No group selected');
        return;
      }

      const token = await getToken();
      const { data } = await axios.post(
        `${backendUrl}/api/study-groups/remove-member`,
        { 
          groupId: selectedGroup._id, 
          memberId 
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (data.success) {
        // Update the local state to reflect the change
        setSelectedGroup(prevGroup => ({
          ...prevGroup,
          members: prevGroup.members.filter(m => m._id !== memberId)
        }));
        setGroups(prevGroups => 
          prevGroups.map(g => 
            g._id === selectedGroup._id 
              ? { ...g, members: g.members.filter(m => m._id !== memberId) }
              : g
          )
        );
        toast.success('Member removed successfully');
      }
    } catch (error) {
      console.error('Remove member error:', error);
      toast.error(error.response?.data?.message || 'Failed to remove member');
    }
  };

  const deleteGroup = async (groupId) => {
    try {
      if (!window.confirm('Are you sure you want to delete this group?')) {
        return;
      }

      const token = await getToken();
      const { data } = await axios.delete(
        `${backendUrl}/api/study-groups/${groupId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (data.success) {
        setGroups(prevGroups => prevGroups.filter(group => group._id !== groupId));
        setSelectedGroup(null);
        toast.success('Group deleted successfully');
      } else {
        toast.error(data.message || 'Failed to delete group');
      }
    } catch (error) {
      console.error('Delete group error:', error);
      toast.error(error.response?.data?.message || 'Failed to delete group');
    }
  };

  // Consolidate renderMemberItem function - keep only one version
  const renderMemberItem = (member) => {
    if (!member || !selectedGroup) return null;

    const isCreator = selectedGroup.creator === member._id;
    const currentUserIsCreator = userData?._id === selectedGroup?.creator;

    return (
      <div key={member._id} className="flex items-center justify-between py-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
            {member.name?.[0] || '?'}
          </div>
          <div>
            <p className="text-sm font-medium text-gray-900">{member.name}</p>
            {isCreator && (
              <span className="ml-2 text-xs bg-purple-100 text-purple-800 px-2 py-0.5 rounded-full">
                Creator
              </span>
            )}
          </div>
        </div>
        {currentUserIsCreator && !isCreator && (
          <button
            onClick={() => removeMember(member._id)}
            className="text-sm px-2 py-1 text-red-600 hover:bg-red-50 rounded"
          >
            Remove
          </button>
        )}
      </div>
    );
  };

  // Update group info section
  const renderGroupInfo = () => {
    if (!selectedGroup?.members?.length) {
      return (
        <div className="p-4 text-center text-gray-500">
          No members in this group
        </div>
      );
    }

    return (
      <div className="p-4">
        <h2 className="font-semibold text-gray-800 mb-4">Group Members</h2>
        <div className="divide-y">
          {selectedGroup.members.map(member => (
            <div key={member._id}>
              {renderMemberItem(member)}
            </div>
          ))}
        </div>
      </div>
    );
  };

  // Update group members section with key prop
  const renderGroupMembers = () => {
    if (!selectedGroup?.members) return null;

    return (
        <div className="p-4">
            <h3 className="font-medium mb-4">Group Members</h3>
            <div className="space-y-2">
                {selectedGroup.members.map((member) => (
                    <React.Fragment key={member._id || member.userId || member}>
                        {renderMemberItem(member)}
                    </React.Fragment>
                ))}
            </div>
        </div>
    );
  };

  // Add null check for group messages rendering
  const renderGroupMessages = () => {
    if (!messages || messages.length === 0) {
      return (
        <div className="text-center text-gray-500 py-4">
          No messages yet. Be the first to send a message!
        </div>
      );
    }

    return (
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map(message => (
          <div
            key={message._id}
            className={`flex ${
              message.sender._id === userData._id ? 'justify-end' : 'justify-start'
            }`}
          >
            <div
              className={`max-w-[70%] rounded-lg px-4 py-2 ${
                message.sender._id === userData._id
                  ? 'bg-green-100'
                  : 'bg-gray-100'
              }`}
            >
              <p className="text-sm font-medium text-gray-900">
                {message.sender.name}
              </p>
              <p className="text-gray-800">{message.content}</p>
              <p className="text-xs text-gray-500 mt-1">
                {new Date(message.createdAt).toLocaleTimeString()}
              </p>
            </div>
          </div>
        ))}
      </div>
    );
  };

  // Update the group header rendering to include delete button
  const renderGroupHeader = () => (
    <div className="p-4 border-b flex justify-between items-center">
      <h2 className="font-semibold text-gray-800">{selectedGroup.name}</h2>
      {userData._id === selectedGroup.creator && (
        <button
          onClick={() => deleteGroup(selectedGroup._id)}
          className="text-red-600 hover:text-red-800 text-sm font-medium flex items-center gap-1"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
          Delete Group
        </button>
      )}
    </div>
  );

  const handleLeaveGroup = async () => {
    try {
      if (!window.confirm('Are you sure you want to leave this group?')) return;
      
      const token = await getToken();
      const { data } = await axios.post(
        `${backendUrl}/api/study-groups/leave`,
        { groupId: selectedGroup._id },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (data.success) {
        setGroups(prev => prev.filter(g => g._id !== selectedGroup._id));
        setSelectedGroup(null);
        setShowMembersSidebar(false);
        toast.success('Left group successfully');
      }
    } catch (error) {
      toast.error('Failed to leave group');
    }
  };

  // Update the members sidebar to include leave group option
  const renderMembersSidebar = () => {
    if (!showMembersSidebar || !selectedGroup) return null;
    const isCreator = selectedGroup.creator === userData?._id;
    
    // Ensure members array exists and is valid
    const members = selectedGroup.members || [];

    return (
      <div className="fixed inset-0 z-50">
        {/* Dark overlay */}
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity" 
          onClick={() => setShowMembersSidebar(false)}
        />
        
        {/* Slide-in panel */}
        <div className="fixed right-0 top-0 bottom-0 w-[90vw] max-w-md bg-white flex flex-col shadow-xl transition-transform duration-300">
          {/* Header */}
          <div className="p-6 border-b border-gray-200 sticky top-0 bg-white z-10">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Group Members</h2>
                <p className="text-sm text-gray-500 mt-1">{selectedGroup.members?.length || 0} members</p>
              </div>
              <button 
                onClick={() => setShowMembersSidebar(false)}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Search and Invite */}
            <form onSubmit={handleInviteMember} className="mt-4">
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <input
                    type="email"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder="Enter email to invite"
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                  <svg className="w-5 h-5 text-gray-400 absolute left-3 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm font-medium flex-shrink-0"
                >
                  Invite
                </button>
              </div>
            </form>

            {/* Show group ID for creator */}
            {isCreator && (
              <div className="mt-4 flex items-center gap-2">
                <span className="text-xs text-gray-500">Group ID:</span>
                <span className="font-mono text-xs bg-gray-100 px-2 py-1 rounded">{selectedGroup._id}</span>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(selectedGroup._id);
                    toast.success('Group ID copied!');
                  }}
                  className="text-green-600 hover:text-green-800 text-xs px-2 py-1 rounded"
                  title="Copy Group ID"
                >
                  Copy
                </button>
              </div>
            )}
          </div>

          {/* Members List */}
          <div className="flex-1 overflow-y-auto p-6">
            <div className="space-y-4">
              {members.length > 0 ? members.map(member => {
                // Skip invalid members
                if (!member || !member._id) return null;

                const isCreator = member._id === selectedGroup.creator;
                const isSelf = member._id === userData?._id;

                return (
                  <div 
                    key={member._id} 
                    className={`flex items-center gap-3 p-3 rounded-lg transition-colors
                      ${isCreator ? 'bg-purple-50' : 'hover:bg-gray-50'}`}
                  >
                    <div className="relative">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-green-100 to-green-200 flex items-center justify-center text-green-600 font-semibold text-lg">
                        {member.name?.charAt(0)?.toUpperCase() || '?'}
                      </div>
                      {isCreator && (
                        <div className="absolute -top-1 -right-1 bg-purple-100 rounded-full p-1">
                          <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                          </svg>
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-gray-900 truncate">{member.name || 'Unknown'}</p>
                        {isSelf && <span className="text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded-full">You</span>}
                      </div>
                      
                    </div>
                    
                  </div>
                );
              }) : (
                <div className="text-center text-gray-500">
                  No members found
                </div>
              )}
            </div>
          </div>

          {/* Footer Actions */}
          {!isCreator && (
            <div className="p-6 bg-gray-50 border-t">
              <button
                onClick={handleLeaveGroup}
                className="w-full py-3 px-4 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg flex items-center justify-center gap-2 font-medium transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" 
                    d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                Leave Group
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  // Add Join Group by ID modal
  const renderJoinGroupModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-md w-full p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Join Group by ID</h2>
        <form onSubmit={handleJoinGroupById}>
          <input
            type="text"
            value={joinGroupId}
            onChange={e => setJoinGroupId(e.target.value)}
            placeholder="Enter Group ID"
            className="w-full rounded-lg border border-gray-300 px-4 py-2 mb-4 focus:outline-none focus:ring-2 focus:ring-green-500"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowJoinModal(false)}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              Join Group
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  const handleUpdateGroup = async () => {
    try {
      const token = await getToken();
      const { data } = await axios.put(
        `${backendUrl}/api/study-groups/${selectedGroup._id}`,
        editedGroup,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (data.success) {
        setSelectedGroup(prev => ({ ...prev, ...editedGroup }));
        setGroups(prev => 
          prev.map(g => g._id === selectedGroup._id ? 
            { ...g, ...editedGroup } : g
          )
        );
        setIsEditing(false);
        toast.success('Group updated successfully');
      }
    } catch (error) {
      toast.error('Failed to update group');
    }
  };

  const handleInviteMember = async (e) => {
    e.preventDefault();
    
    if (!inviteEmail.trim()) {
      toast.error('Please enter an email address');
      return;
    }

    try {
      const token = await getToken();
      const { data } = await axios.post(
        `${backendUrl}/api/study-groups/${selectedGroup._id}/invite`,
        { email: inviteEmail },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (data.success) {
        // Update the group members in state
        setSelectedGroup(prevGroup => ({
          ...prevGroup,
          members: [...prevGroup.members, data.member]
        }));
        
        // Update the groups list
        setGroups(prevGroups => 
          prevGroups.map(g => 
            g._id === selectedGroup._id 
              ? { ...g, members: [...g.members, data.member] }
              : g
          )
        );
        
        setInviteEmail('');
        toast.success('Member invited successfully');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to invite member');
    }
  };

  // Update the chat header to include the members button
  const renderChatHeader = () => (
    <div className="bg-white border-b px-6 py-4 flex items-center justify-between">
      <div>
        <h2 className="text-xl font-semibold">{selectedGroup.name}</h2>
        <p className="text-sm text-gray-500">{selectedGroup.description}</p>
      </div>
      <div className="flex items-center gap-3">
        {/* Add Delete Button for Creator */}
        {userData?._id === selectedGroup?.creator && (
          <button
            onClick={() => deleteGroup(selectedGroup._id)}
            className="p-2 text-red-600 hover:bg-red-50 rounded-lg flex items-center gap-2"
            title="Delete Group"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" 
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            <span className="text-sm hidden sm:inline">Delete Group</span>
          </button>
        )}
        <button
          onClick={() => setShowMembersSidebar(true)}
          className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" 
              d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
          <span className="text-sm hidden sm:inline">Members</span>
        </button>
      </div>
    </div>
  );

  // Add this function inside the component
  const handleJoinGroupById = async (e) => {
    e.preventDefault();
    if (!joinGroupId.trim()) {
      toast.error('Please enter a group ID');
      return;
    }
    try {
      const token = await getToken();
      const { data } = await axios.post(
        `${backendUrl}/api/study-groups/join`,
        { groupId: joinGroupId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (data.success) {
        setGroups(prev => [...prev, data.group]);
        setShowJoinModal(false);
        setJoinGroupId('');
        toast.success('Joined group successfully');
      } else {
        toast.error(data.message || 'Failed to join group');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to join group');
    }
  };

  const fetchInvitations = async () => {
    try {
      const token = await getToken();
      const { data } = await axios.get(
        `${backendUrl}/api/study-groups/invitations`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (data.success) {
        setInvitations(data.invitations);
      } else {
        toast.error(data.message || 'Failed to fetch invitations');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to fetch invitations');
    }
  };

  const handleAcceptInvitation = async (groupId) => {
    try {
      const token = await getToken();
      const { data } = await axios.post(
        `${backendUrl}/api/study-groups/accept-invitation`,
        { groupId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (data.success) {
        toast.success('Invitation accepted');
        setInvitations(prev => prev.filter(inv => inv._id !== groupId));
        fetchGroups();
      } else {
        toast.error(data.message || 'Failed to accept invitation');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to accept invitation');
    }
  };

  const handleRejectInvitation = async (groupId) => {
    try {
      const token = await getToken();
      const { data } = await axios.post(
        `${backendUrl}/api/study-groups/reject-invitation`,
        { groupId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (data.success) {
        toast.success('Invitation rejected');
        setInvitations(prev => prev.filter(inv => inv._id !== groupId));
      } else {
        toast.error(data.message || 'Failed to reject invitation');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to reject invitation');
    }
  };

  // Modal to show invitations
  const renderInvitesModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-md w-full p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Study Group Invitations</h2>
        <div className="space-y-4">
          {invitations.length === 0 ? (
            <div className="text-gray-500 text-center">No invitations found.</div>
          ) : (
            invitations.map(invite => (
              <div key={invite._id} className="border rounded-lg p-3 flex flex-col gap-2">
                <div>
                  <span className="font-semibold">{invite.name}</span>
                  <span className="ml-2 text-xs text-gray-500">{invite.description}</span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleAcceptInvitation(invite._id)}
                    className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700"
                  >
                    Accept
                  </button>
                  <button
                    onClick={() => handleRejectInvitation(invite._id)}
                    className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
        <div className="flex justify-end mt-4">
          <button
            onClick={() => setShowInvitesModal(false)}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );

  const fetchRelevantGroups = async () => {
    try {
      const token = await getToken();
      const { data } = await axios.get(
        `${backendUrl}/api/study-groups/relevant-groups`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (data.success) {
        setRelevantGroups(data.groups);
      }
    } catch (error) {
      toast.error('Failed to fetch relevant study groups');
    }
  };

  useEffect(() => {
    fetchRelevantGroups();
  }, [userData]);

  const handleSendJoinRequest = async (groupId) => {
    try {
      const token = await getToken();
      const { data } = await axios.post(
        `${backendUrl}/api/study-groups/request-join`,
        { groupId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (data.success) {
        toast.success('Join request sent');
      } else {
        toast.error(data.message || 'Failed to send join request');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to send join request');
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar />
      <div className="w-full md:pl-64 flex-1">
        <div className="max-w-7xl mx-auto p-0 mt-0 h-[calc(100vh-4rem)]">
          {isLoading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-green-500"></div>
            </div>
          ) : (
            <div className="h-full flex flex-col lg:flex-row">
              {/* Groups Sidebar - Made Responsive */}
              <div className="lg:w-80 bg-white border-r flex flex-col h-[300px] lg:h-full overflow-hidden">
                <div className="p-4 border-b flex justify-between items-center">
                  <h1 className="text-xl font-semibold">Study Groups</h1>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        fetchInvitations();
                        setShowInvitesModal(true);
                      }}
                      className="p-2 text-yellow-600 hover:bg-yellow-50 rounded-full"
                      title="View Invitations"
                    >
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 17l4 4 4-4m-4-5v9" />
                      </svg>
                    </button>
                    <button
                      onClick={() => setShowJoinModal(true)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-full"
                      title="Join Group by ID"
                    >
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                      </svg>
                    </button>
                    <button
                      onClick={() => setShowCreateModal(true)}
                      className="p-2 text-green-600 hover:bg-green-50 rounded-full"
                      title="Create New Group"
                    >
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                      </svg>
                    </button>
                  </div>
                </div>
                <div className="overflow-y-auto flex-1">
                  {/* --- Course-Related Study Groups Section --- */}
                  <div className="p-2">
                    <h2 className="text-md font-semibold text-green-700 mb-2">Course-Related Study Groups</h2>
                    {/* Groups the student is already a member of */}
                    {groups.filter(g => g.course).length === 0 && relevantGroups.filter(g => g.course).length === 0 && (
                      <div className="text-gray-400 text-sm mb-2">No course-related groups</div>
                    )}
                    {groups.filter(g => g.course).map(group => (
                      <button
                        key={group._id}
                        onClick={() => handleGroupSelect(group)}
                        className={`w-full p-4 text-left hover:bg-gray-50 flex items-center gap-3 border-b ${selectedGroup?._id === group._id ? 'bg-green-50' : ''}`}
                      >
                        <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center text-green-600 font-bold">
                          {group.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-medium text-gray-900 truncate">{group.name}</h3>
                          <p className="text-xs text-gray-500 truncate">
                            {group.course && (group.course.courseTitle || group.course.name || group.course._id)}
                          </p>
                          <p className="text-sm text-gray-500">
                            {group.members.length} member{group.members.length !== 1 ? 's' : ''}
                          </p>
                        </div>
                      </button>
                    ))}
                    {/* Public course groups the student is NOT a member of */}
                    {relevantGroups
                      .filter(g => g.course && !groups.some(joined => joined._id === g._id))
                      .map(group => (
                        <div
                          key={group._id}
                          className="w-full p-4 flex items-center gap-3 border-b bg-yellow-50 rounded mb-2"
                        >
                          <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center text-green-600 font-bold">
                            {group.name.charAt(0).toUpperCase()}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-medium text-gray-900 truncate">{group.name}</h3>
                            <p className="text-xs text-gray-500 truncate">
                              {group.course && (group.course.courseTitle || group.course.name || group.course._id)}
                            </p>
                            <p className="text-sm text-gray-500">
                              {group.members.length} member{group.members.length !== 1 ? 's' : ''}
                            </p>
                          </div>
                          <button
                            onClick={() => handleSendJoinRequest(group._id)}
                            className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-xs"
                          >
                            Send Join Request
                          </button>
                        </div>
                      ))}
                  </div>
                  {/* --- Private/Other Study Groups Section --- */}
                  <div className="p-2 mt-4">
                    <h2 className="text-md font-semibold text-blue-700 mb-2">Private/Other Study Groups</h2>
                    {groups.filter(g => !g.course).length === 0 && (
                      <div className="text-gray-400 text-sm mb-2">No private groups</div>
                    )}
                    {groups.filter(g => !g.course).map(group => (
                      <button
                        key={group._id}
                        onClick={() => handleGroupSelect(group)}
                        className={`w-full p-4 text-left hover:bg-gray-50 flex items-center gap-3 border-b ${selectedGroup?._id === group._id ? 'bg-green-50' : ''}`}
                      >
                        <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                          {group.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-medium text-gray-900 truncate">{group.name}</h3>
                          <p className="text-sm text-gray-500">
                            {group.members.length} member{group.members.length !== 1 ? 's' : ''}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Main Chat Area - Made Responsive */}
              <div className="flex-1 flex flex-col h-[calc(100vh-300px)] lg:h-full bg-gray-50">
                {selectedGroup ? (
                  <>
                    {renderChatHeader()}
                    <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
                      {messages.map(message => (
                        <div
                          key={message._id}
                          className={`flex ${message.sender._id === userData._id ? 'justify-end' : 'justify-start'}`}
                        >
                          <div className={`flex items-start max-w-[70%] gap-3 
                            ${message.sender._id === userData._id ? 'flex-row-reverse' : ''}`}
                          >
                            <div className="w-8 h-8 rounded-full bg-gray-200 flex-shrink-0 flex items-center justify-center">
                              {message.sender.name.charAt(0)}
                            </div>
                            <div className={`rounded-lg px-4 py-2 shadow-sm
                              ${message.sender._id === userData._id 
                                ? 'bg-green-600 text-white' 
                                : 'bg-white'}`}
                            >
                              <div className="flex items-baseline gap-2">
                                <p className={`text-sm font-medium
                                  ${message.sender._id === userData._id ? 'text-green-50' : 'text-gray-900'}`}
                                >
                                  {message.sender.name}
                                </p>
                                <span className={`text-xs
                                  ${message.sender._id === userData._id ? 'text-green-100' : 'text-gray-500'}`}
                                >
                                  {new Date(message.createdAt).toLocaleTimeString()
                                  }
                                </span>
                              </div>
                              <p className={message.sender._id === userData._id ? 'text-white' : 'text-gray-800'}>
                                {message.content}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="bg-white border-t p-4">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newMessage}
                          onChange={(e) => setNewMessage(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                          placeholder="Type your message..."
                          className="flex-1 rounded-full border border-gray-300 px-6 py-3 focus:outline-none focus:ring-2 focus:ring-green-500"
                        />
                        <button
                          onClick={sendMessage}
                          disabled={!newMessage.trim()}
                          className="p-3 bg-green-600 text-white rounded-full hover:bg-green-700 disabled:opacity-50"
                        >
                          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-gray-500 bg-gray-50 p-8 text-center">
                    <svg className="w-16 h-16 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z" />
                    </svg>
                    <h2 className="text-xl font-semibold mb-2">Welcome to Study Groups</h2>
                    <p className="max-w-md text-gray-600">
                      Select a group to start chatting or create a new group to collaborate with other students.
                    </p>
                  </div>
                )}
              </div>
              
              {/* Add the members sidebar */}
              {renderMembersSidebar()}
            </div>
          )}
          
          {/* Keep existing modals */}
          {showCreateModal && (
            <CreateGroupModal
              onClose={() => setShowCreateModal(false)}
              onCreate={createGroup}
            />
          )}
          {showJoinModal && renderJoinGroupModal()}
          {showInvitesModal && renderInvitesModal()}
        </div>
      </div>
    </div>
  );
};

// Export at top level
export default StudyGroups;
