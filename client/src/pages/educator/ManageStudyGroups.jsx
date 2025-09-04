import React, { useEffect, useState, useContext } from 'react';
import { AppContext } from '../../context/AppContext';
import axios from 'axios';
import { toast } from 'react-toastify';

const ManageStudyGroups = () => {
  const { backendUrl, getToken } = useContext(AppContext);
  const [groups, setGroups] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [joinRequests, setJoinRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch all groups created by educator
  const fetchGroups = async () => {
    try {
      setIsLoading(true);
      const token = await getToken();
      const { data } = await axios.get(`${backendUrl}/api/study-groups?createdByMe=true`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (data.success) {
        setGroups(data.groups);
      } else {
        toast.error(data.message || 'Failed to fetch groups');
      }
    } catch (error) {
      toast.error('Failed to fetch groups');
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch join requests for selected group
  const fetchJoinRequests = async (groupId) => {
    try {
      const token = await getToken();
      const { data } = await axios.get(
        `${backendUrl}/api/study-groups/${groupId}/join-requests`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (data.success) {
        setJoinRequests(data.requests);
      } else {
        toast.error(data.message || 'Failed to fetch join requests');
      }
    } catch (error) {
      toast.error('Failed to fetch join requests');
    }
  };

  // Accept join request
  const handleAccept = async (groupId, userId) => {
    try {
      const token = await getToken();
      const { data } = await axios.post(
        `${backendUrl}/api/study-groups/accept-join-request`,
        { groupId, userId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (data.success) {
        toast.success('Student added to group');
        fetchJoinRequests(groupId);
      } else {
        toast.error(data.message || 'Failed to accept join request');
      }
    } catch (error) {
      toast.error('Failed to accept join request');
    }
  };

  // Reject join request
  const handleReject = async (groupId, userId) => {
    try {
      const token = await getToken();
      const { data } = await axios.post(
        `${backendUrl}/api/study-groups/reject-join-request`,
        { groupId, userId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (data.success) {
        toast.success('Join request rejected');
        fetchJoinRequests(groupId);
      } else {
        toast.error(data.message || 'Failed to reject join request');
      }
    } catch (error) {
      toast.error('Failed to reject join request');
    }
  };

  useEffect(() => {
    fetchGroups();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <h1 className="text-2xl font-bold mb-6">Manage Study Groups</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Groups List */}
        <div>
          <h2 className="text-lg font-semibold mb-4">Your Study Groups</h2>
          {isLoading ? (
            <div className="text-gray-500">Loading...</div>
          ) : (
            <div className="space-y-4">
              {groups.length === 0 ? (
                <div className="text-gray-500">No groups found.</div>
              ) : (
                groups.map(group => (
                  <div
                    key={group._id}
                    className={`border rounded-lg p-4 flex justify-between items-center cursor-pointer ${
                      selectedGroup?._id === group._id ? 'bg-green-50' : 'bg-white'
                    }`}
                    onClick={() => {
                      setSelectedGroup(group);
                      fetchJoinRequests(group._id);
                    }}
                  >
                    <div>
                      <span className="font-semibold">{group.name}</span>
                      <span className="ml-2 text-xs text-gray-500">{group.description}</span>
                    </div>
                    <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg text-xs font-medium">
                      {group.course?.courseTitle || 'No Course'}
                    </span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
        {/* Join Requests Panel */}
        <div>
          <h2 className="text-lg font-semibold mb-4">Student Join Requests</h2>
          {selectedGroup ? (
            <div>
              <div className="mb-2 text-gray-700 font-medium">
                Group: <span className="font-semibold">{selectedGroup.name}</span>
              </div>
              {joinRequests.length === 0 ? (
                <div className="text-gray-500">No join requests for this group.</div>
              ) : (
                joinRequests.map(user => (
                  <div key={user._id} className="border rounded-lg p-3 mb-2 flex justify-between items-center">
                    <div>
                      <span className="font-semibold">{user.name}</span>
                      <span className="ml-2 text-xs text-gray-500">{user.email}</span>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleAccept(selectedGroup._id, user._id)}
                        className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700"
                      >
                        Accept
                      </button>
                      <button
                        onClick={() => handleReject(selectedGroup._id, user._id)}
                        className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : (
            <div className="text-gray-500">Select a group to view join requests.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ManageStudyGroups;
