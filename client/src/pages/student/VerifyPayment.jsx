import React, { useEffect, useContext } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AppContext } from '../../context/AppContext';
import axios from 'axios';
import { toast } from 'react-toastify';
import Loading from '../../components/students/Loading';

const VerifyPayment = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { backendUrl, getToken } = useContext(AppContext);

    useEffect(() => {
        const verifyPayment = async () => {
            try {
                const params = new URLSearchParams(location.search);
                const sessionId = params.get('session_id');
                const courseId = params.get('course_id');

                if (!sessionId || !courseId) {
                    toast.error('Missing required parameters');
                    navigate('/my-enrollments');
                    return;
                }

                const token = await getToken();
                const { data } = await axios.post(
                    `${backendUrl}/api/user/verify-enrollment`,
                    { sessionId, courseId },
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                if (data.success) {
                    toast.success('Successfully enrolled in course!');
                    navigate(`/my-learning`);
                } else {
                    throw new Error(data.message);
                }
            } catch (error) {
                console.error('Verification error:', error);
                toast.error(error.response?.data?.message || 'Failed to verify payment');
                navigate('/my-enrollments');
            }
        };

        verifyPayment();
    }, []);

    return <Loading />;
};

export default VerifyPayment;
