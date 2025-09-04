import React, { useEffect, useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../../context/AppContext';
import axios from 'axios';
import Loading from './Loading';

const RequireSubscription = ({ children }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [hasSubscription, setHasSubscription] = useState(false);
  const { backendUrl, getToken } = useContext(AppContext);
  const navigate = useNavigate();

  useEffect(() => {
    const checkSubscription = async () => {
      try {
        const token = await getToken();
        const { data } = await axios.get(
          `${backendUrl}/api/stress-subscription/check`,
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );

        // Allow access if hasActiveSubscription is true (even if cancelAtPeriodEnd is true)
        if (!data.hasActiveSubscription) {
          navigate('/stress-subscription');
          return;
        }

        setHasSubscription(true);
      } catch (error) {
        console.error('Subscription check failed:', error);
        navigate('/stress-subscription');
      } finally {
        setIsLoading(false);
      }
    };

    checkSubscription();
  }, []);

  if (isLoading) return <Loading />;
  return hasSubscription ? children : null;
};

export default RequireSubscription;
