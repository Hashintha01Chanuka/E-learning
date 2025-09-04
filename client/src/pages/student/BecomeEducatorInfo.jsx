import React, { useContext } from 'react';
import { AppContext } from '../../context/AppContext';
import { toast } from 'react-toastify';
import axios from 'axios';

const BecomeEducatorInfo = () => {
  const { backendUrl, getToken, setIsEducator, navigate } = useContext(AppContext);

  const handleContinue = async () => {
    try {
      const token = await getToken();
      const { data } = await axios.get(
        backendUrl + '/api/educator/update-role',
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (data.success) {
        setIsEducator(true);
        toast.success(data.message);
        navigate('/educator');
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 px-4">
      <div className="max-w-lg w-full bg-white rounded-xl shadow-md p-8">
        <h1 className="text-2xl font-bold mb-4 text-gray-900">Become an Educator</h1>
        <p className="mb-4 text-gray-700">
          As an educator, you can create and publish courses, manage your students, and earn revenue from your content.
        </p>
        <ul className="list-disc pl-6 mb-6 text-gray-600">
          <li>Publish high-quality courses and reach thousands of learners.</li>
          <li>Track your earnings and student progress in your educator dashboard.</li>
          <li>Follow our community guidelines and maintain course quality.</li>
        </ul>
        <div className="flex flex-col gap-3">
          <button
            onClick={handleContinue}
            className="w-full py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition"
          >
            Continue & Become Educator
          </button>
          <button
            onClick={() => navigate('/')}
            className="w-full py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default BecomeEducatorInfo;
