import express from 'express';
import { 
    createGroup, 
    getGroups, 
    getGroupMessages, 
    sendMessage,
    inviteMember,
    makeAdmin,
    removeAdmin,
    leaveGroup,
    deleteGroup,
    joinGroupById,
    getInvitations,
    acceptInvitation,
    rejectInvitation,
    requestJoinGroup,
    getGroupJoinRequests,
    acceptGroupJoinRequest,
    rejectGroupJoinRequest,
    getRelevantGroupsForStudent
} from '../controllers/studyGroupController.js';
import { requireAuth } from '../middlewares/requireAuth.js';

const router = express.Router();

// Base route protected by auth
router.use(requireAuth);

// Group routes
router.post('/', createGroup);
router.get('/', getGroups);
router.delete('/:groupId', deleteGroup);

// Message routes
router.get('/:groupId/messages', getGroupMessages);
router.post('/:groupId/messages', sendMessage);

// Member management
router.post('/:groupId/invite', inviteMember);
router.post('/leave', leaveGroup);
router.post('/add-admin', makeAdmin);
router.post('/remove-admin', removeAdmin);
// Join group by groupId
router.post('/join', joinGroupById);
router.post('/request-join', requestJoinGroup);

// Invitation routes
router.get('/invitations', getInvitations);
router.post('/accept-invitation', acceptInvitation);
router.post('/reject-invitation', rejectInvitation);

// Join request routes
router.get('/:groupId/join-requests', getGroupJoinRequests);
router.post('/accept-join-request', acceptGroupJoinRequest);
router.post('/reject-join-request', rejectGroupJoinRequest);

// Relevant groups for student
router.get('/relevant-groups', getRelevantGroupsForStudent);

export default router;
