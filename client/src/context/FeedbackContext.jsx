import React, { createContext, useState, useEffect, useContext } from 'react';
import { AppContext } from './AppContext';
import axios from 'axios';
import { toast } from 'react-toastify';

export const FeedbackContext = createContext();

export const FeedbackProvider = ({ children }) => {
    const [feedbacks, setFeedbacks] = useState([]);
    const { backendUrl, getToken } = useContext(AppContext);

    const fetchFeedbacks = async () => {
        try {
            const { data } = await axios.get(`${backendUrl}/api/feedback/all`);
            if (data.success) {
                setFeedbacks(data.feedbacks);
            }
        } catch (error) {
            console.error('Error fetching feedbacks:', error);
        }
    };

    const addFeedback = async (feedbackData) => {
        try {
            const token = await getToken();
            const { data } = await axios.post(
                `${backendUrl}/api/feedback/add`,
                feedbackData,
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );

            if (data.success) {
                setFeedbacks([...feedbacks, data.feedback]);
                toast.success('Feedback submitted successfully');
                return true;
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to submit feedback');
            return false;
        }
    };

    useEffect(() => {
        fetchFeedbacks();
    }, []);

    return (
        <FeedbackContext.Provider value={{ feedbacks, addFeedback, fetchFeedbacks }}>
            {children}
        </FeedbackContext.Provider>
    );
};
