import axios from 'axios';
import StudyGroup from '../models/StudyGroup.js';
import User from '../models/User.js';
import { encryptMessage, decryptMessage } from '../utils/encryption.js';

export const createGroup = async (req, res) => {
    try {
        const { name, description, courseId } = req.body;
        const userId = req.auth.userId;

        const group = await StudyGroup.create({
            name,
            description,
            creator: userId,
            members: [userId],
            course: courseId || null
        });

        const populatedGroup = await StudyGroup.findById(group._id)
            .populate('members', 'name imageUrl')
            .populate('creator', 'name imageUrl');

        res.status(201).json({
            success: true,
            group: populatedGroup
        });
    } catch (error) {
        console.error('Create group error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to create group'
        });
    }
};

// Single getGroups function with improved functionality
export const getGroups = async (req, res) => {
    try {
        const userId = req.auth.userId;
        let groups;
        // If 'createdByMe' query param is true, only fetch groups created by this educator
        if (req.query.createdByMe === 'true') {
            groups = await StudyGroup.find({ creator: userId });
        } else {
            // Default: get all groups where user is a member
            groups = await StudyGroup.find({ members: userId });
        }

        // Then, get user data for all members in these groups
        const populatedGroups = await Promise.all(groups.map(async (group) => {
            const memberDetails = await User.find({
                _id: { $in: group.members }
            }).select('name imageUrl _id');

            return {
                ...group.toObject(),
                members: memberDetails
            };
        }));

        res.json({
            success: true,
            groups: populatedGroups
        });
    } catch (error) {
        console.error('Fetch groups error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch groups'
        });
    }
};

export const getGroupMessages = async (req, res) => {
    try {
        const { groupId } = req.params;
        const userId = req.auth.userId;

        const group = await StudyGroup.findOne({
            _id: groupId,
            members: userId
        }).populate('messages.sender', 'name imageUrl');

        if (!group) {
            return res.status(404).json({
                success: false,
                message: 'Group not found or access denied'
            });
        }

        // Decrypt messages
        const decryptedMessages = group.messages.map(msg => ({
            ...msg.toObject(),
            content: decryptMessage({ 
                content: msg.content,
                iv: msg.iv 
            })
        }));

        res.json({
            success: true,
            messages: decryptedMessages
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const sendMessage = async (req, res) => {
    try {
        const { groupId } = req.params;
        const { content } = req.body;
        const userId = req.auth.userId;

        // Encrypt message content
        const encryptedMessage = encryptMessage(content);

        const group = await StudyGroup.findOneAndUpdate(
            {
                _id: groupId,
                members: userId
            },
            {
                $push: {
                    messages: {
                        sender: userId,
                        content: encryptedMessage.content,
                        iv: encryptedMessage.iv
                    }
                }
            },
            { new: true }
        ).populate('messages.sender', 'name imageUrl');

        if (!group) {
            return res.status(404).json({
                success: false,
                message: 'Group not found or access denied'
            });
        }

        // Decrypt message for immediate response
        const lastMessage = group.messages[group.messages.length - 1];
        const decryptedMessage = {
            ...lastMessage.toObject(),
            content: decryptMessage({ 
                content: lastMessage.content,
                iv: lastMessage.iv 
            })
        };

        res.json({
            success: true,
            message: decryptedMessage
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const inviteMember = async (req, res) => {
    try {
        const { groupId } = req.params;
        const { email } = req.body;
        const userId = req.auth.userId;

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        const group = await StudyGroup.findById(groupId);

        if (!group) {
            return res.status(404).json({
                success: false,
                message: 'Group not found'
            });
        }

        // Don't invite if already a member or already invited
        if (group.members.includes(user._id) || group.pendingInvites.includes(user._id)) {
            return res.status(400).json({
                success: false,
                message: 'User is already a member or already invited'
            });
        }

        group.pendingInvites.addToSet(user._id);
        await group.save();

        res.json({
            success: true,
            message: 'Invitation sent',
            invitedUser: {
                _id: user._id,
                name: user.name,
                imageUrl: user.imageUrl
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get all invitations for the logged-in user
export const getInvitations = async (req, res) => {
    try {
        const userId = req.auth.userId;
        const groups = await StudyGroup.find({ pendingInvites: userId })
            .populate('creator', 'name imageUrl')
            .select('name description creator _id');
        res.json({
            success: true,
            invitations: groups
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Accept invitation
export const acceptInvitation = async (req, res) => {
    try {
        const { groupId } = req.body;
        const userId = req.auth.userId;

        const group = await StudyGroup.findById(groupId);
        if (!group) {
            return res.status(404).json({
                success: false,
                message: 'Group not found'
            });
        }

        if (!group.pendingInvites.includes(userId)) {
            return res.status(400).json({
                success: false,
                message: 'No pending invitation found'
            });
        }

        group.pendingInvites = group.pendingInvites.filter(id => id !== userId);
        group.members.addToSet(userId);
        await group.save();

        res.json({
            success: true,
            message: 'Invitation accepted, joined group'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Reject invitation
export const rejectInvitation = async (req, res) => {
    try {
        const { groupId } = req.body;
        const userId = req.auth.userId;

        const group = await StudyGroup.findById(groupId);
        if (!group) {
            return res.status(404).json({
                success: false,
                message: 'Group not found'
            });
        }

        if (!group.pendingInvites.includes(userId)) {
            return res.status(400).json({
                success: false,
                message: 'No pending invitation found'
            });
        }

        group.pendingInvites = group.pendingInvites.filter(id => id !== userId);
        await group.save();

        res.json({
            success: true,
            message: 'Invitation rejected'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const removeMember = async (req, res) => {
  try {
    const { groupId, memberId } = req.body;
    const userId = req.auth.userId;

    // Validate input
    if (!groupId || !memberId) {
      return res.status(400).json({
        success: false,
        message: 'Group ID and Member ID are required'
      });
    }

    // Find the group
    const group = await StudyGroup.findById(groupId);
    
    if (!group) {
      return res.status(404).json({
        success: false,
        message: 'Group not found'
      });
    }

    // Check if requester is the creator
    if (group.creator !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Only the group creator can remove members'
      });
    }

    // Check if trying to remove the creator
    if (memberId === group.creator) {
      return res.status(403).json({
        success: false,
        message: 'Cannot remove the group creator'
      });
    }

    // Remove member from group
    group.members = group.members.filter(id => id !== memberId);
    await group.save();

    // Populate member details before sending response
    const updatedGroup = await StudyGroup.findById(groupId)
      .populate('members', 'name imageUrl');

    res.json({
      success: true,
      message: 'Member removed successfully',
      group: updatedGroup
    });

  } catch (error) {
    console.error('Remove member error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to remove member'
    });
  }
};

export const deleteGroup = async (req, res) => {
    try {
        const { groupId } = req.params;
        const userId = req.auth.userId;

        // Find group
        const group = await StudyGroup.findById(groupId);
        if (!group) {
            return res.status(404).json({
                success: false,
                message: 'Group not found'
            });
        }

        // Check if user is creator
        if (group.creator !== userId) {
            return res.status(403).json({
                success: false,
                message: 'Only group creator can delete the group'
            });
        }

        // Delete group
        await StudyGroup.findByIdAndDelete(groupId);

        res.json({
            success: true,
            message: 'Group deleted successfully'
        });
    } catch (error) {
        console.error('Delete group error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to delete group'
        });
    }
};

export const makeAdmin = async (req, res) => {
    try {
        const { groupId, memberId } = req.body;
        const userId = req.auth.userId;

        const group = await StudyGroup.findById(groupId);
        
        if (!group || !group.isCreator(userId)) {
            return res.status(403).json({
                success: false,
                message: 'Only creator can manage admins'
            });
        }

        if (!group.members.includes(memberId)) {
            return res.status(400).json({
                success: false,
                message: 'User must be a member first'
            });
        }

        group.admins.addToSet(memberId);
        await group.save();

        res.json({
            success: true,
            message: 'Admin role assigned successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const removeAdmin = async (req, res) => {
    try {
        const { groupId, adminId } = req.body;
        const userId = req.auth.userId;

        const group = await StudyGroup.findById(groupId);
        
        if (!group) {
            return res.status(404).json({
                success: false,
                message: 'Group not found'
            });
        }

        // Only creator can remove admins
        if (group.creator !== userId) {
            return res.status(403).json({
                success: false,
                message: 'Only creator can remove admins'
            });
        }

        // Cannot remove creator from admins
        if (adminId === group.creator) {
            return res.status(400).json({
                success: false,
                message: 'Cannot remove creator from admin role'
            });
        }

        group.admins = group.admins.filter(id => id !== adminId);
        await group.save();

        await group.populate('members', 'name imageUrl');
        await group.populate('admins', 'name imageUrl');

        res.json({
            success: true,
            group
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const leaveGroup = async (req, res) => {
    try {
        const { groupId } = req.body;
        const userId = req.auth.userId;

        const group = await StudyGroup.findById(groupId);
        
        if (!group) {
            return res.status(404).json({
                success: false,
                message: 'Group not found'
            });
        }

        // Can't leave if you're the creator
        if (group.creator === userId) {
            return res.status(400).json({
                success: false,
                message: 'Group creator cannot leave. Delete the group instead.'
            });
        }

        // Remove user from members
        if (!group.members.includes(userId)) {
            return res.status(400).json({
                success: false,
                message: 'Not a member of this group'
            });
        }

        group.members = group.members.filter(id => id.toString() !== userId);
        
        // Also remove from admins if they were an admin
        if (group.admins?.includes(userId)) {
            group.admins = group.admins.filter(id => id.toString() !== userId);
        }

        await group.save();

        res.json({
            success: true,
            message: 'Successfully left the group'
        });

    } catch (error) {
        console.error('Leave group error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to leave group'
        });
    }
};

// Join group by groupId
export const joinGroupById = async (req, res) => {
    try {
        const { groupId } = req.body;
        const userId = req.auth.userId;

        if (!groupId) {
            return res.status(400).json({
                success: false,
                message: 'Group ID is required'
            });
        }

        const group = await StudyGroup.findById(groupId);
        if (!group) {
            return res.status(404).json({
                success: false,
                message: 'Group not found'
            });
        }

        // Check if already a member
        if (group.members.includes(userId)) {
            return res.status(400).json({
                success: false,
                message: 'You are already a member of this group'
            });
        }

        group.members.addToSet(userId);
        await group.save();

        // Populate members and creator for response
        await group.populate('members', 'name imageUrl');
        await group.populate('creator', 'name imageUrl');

        res.json({
            success: true,
            message: 'Joined group successfully',
            group
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Student requests to join a course-linked study group
export const requestJoinGroup = async (req, res) => {
    try {
        const { groupId } = req.body;
        const userId = req.auth.userId;

        const group = await StudyGroup.findById(groupId);
        if (!group) return res.status(404).json({ success: false, message: 'Group not found' });

        // Only allow requests for course-linked groups
        if (!group.course) return res.status(400).json({ success: false, message: 'Not a course-linked group' });

        // Already a member or already requested
        if (group.members.includes(userId) || group.joinRequests.includes(userId))
            return res.status(400).json({ success: false, message: 'Already a member or request pending' });

        group.joinRequests.addToSet(userId);
        await group.save();

        res.json({ success: true, message: 'Join request sent' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Educator views join requests for their group
export const getGroupJoinRequests = async (req, res) => {
    try {
        const { groupId } = req.params;
        const userId = req.auth.userId;

        const group = await StudyGroup.findById(groupId).populate('joinRequests', 'name email imageUrl');
        if (!group) return res.status(404).json({ success: false, message: 'Group not found' });

        if (group.creator !== userId) return res.status(403).json({ success: false, message: 'Not group creator' });

        res.json({ success: true, requests: group.joinRequests });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Educator accepts join request
export const acceptGroupJoinRequest = async (req, res) => {
    try {
        const { groupId, userId: studentId } = req.body;
        const educatorId = req.auth.userId;

        const group = await StudyGroup.findById(groupId);
        if (!group) return res.status(404).json({ success: false, message: 'Group not found' });

        if (group.creator !== educatorId) return res.status(403).json({ success: false, message: 'Not group creator' });

        // Remove from joinRequests, add to members
        group.joinRequests = group.joinRequests.filter(id => id !== studentId);
        group.members.addToSet(studentId);
        await group.save();

        res.json({ success: true, message: 'Student added to group' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Educator rejects join request
export const rejectGroupJoinRequest = async (req, res) => {
    try {
        const { groupId, userId: studentId } = req.body;
        const educatorId = req.auth.userId;

        const group = await StudyGroup.findById(groupId);
        if (!group) return res.status(404).json({ success: false, message: 'Group not found' });

        if (group.creator !== educatorId) return res.status(403).json({ success: false, message: 'Not group creator' });

        group.joinRequests = group.joinRequests.filter(id => id !== studentId);
        await group.save();

        res.json({ success: true, message: 'Join request rejected' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Get relevant study groups for a student (by enrolled courses)
export const getRelevantGroupsForStudent = async (req, res) => {
    try {
        const userId = req.auth.userId;
        // Get user's enrolled courses
        const user = await User.findById(userId).select('enrolledCourses');
        const courseIds = user.enrolledCourses;

        // Find groups linked to those courses
        const groups = await StudyGroup.find({ course: { $in: courseIds } })
            .populate('course', 'courseTitle')
            .populate('creator', 'name');

        res.json({ success: true, groups });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
