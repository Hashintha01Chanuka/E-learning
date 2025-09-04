import React, { useEffect, useContext } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AppContext } from '../../context/AppContext';
import axios from 'axios';
import { toast } from 'react-toastify';
import Loading from '../../components/students/Loading';

const VerifyStressSubscription = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { backendUrl, getToken } = useContext(AppContext);

  useEffect(() => {
    const verifySubscription = async () => {
      try {
        const params = new URLSearchParams(location.search);
        const sessionId = params.get('session_id');

        if (!sessionId) {
          toast.error('Missing session information');
          navigate('/stress-subscription');
          return;
        }

        const token = await getToken();
        console.log('Verifying session:', sessionId); // Debug log

        const response = await axios.post(
          `${backendUrl}/api/stress-subscription/verify`,
          { sessionId },
          {
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          }
        );

        if (response.data.success) {
          toast.success('Successfully subscribed to Stress Predictor Pro!');
          navigate('/stress-predictor-pro');
        } else {
          throw new Error(response.data.message || 'Verification failed');
        }
      } catch (error) {
        console.error('Verification error details:', error.response?.data || error);
        toast.error(error.response?.data?.message || 'Failed to verify subscription');
        navigate('/stress-subscription');
      }
    };

    verifySubscription();
  }, [location.search, backendUrl, getToken, navigate]);

  return <Loading />;
};

export default VerifyStressSubscription;
