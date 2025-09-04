import React, { useEffect, useState, useContext } from "react";
import { AppContext } from "../../../client/src/context/AppContext";
import axios from "axios";
import { toast } from "react-toastify";

const ApproveReviews = () => {
  const { backendUrl, getAdminToken } = useContext(AppContext);
  const [approvedReviews, setApprovedReviews] = useState([]);

  const fetchApprovedReviews = async () => {
    try {
      const token = await getAdminToken();
      const { data } = await axios.get(`${backendUrl}/api/admin/approved-reviews`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (data.success) {
        setApprovedReviews(data.feedback);
      } else {
        toast.error("Failed to fetch approved reviews.");
      }
    } catch (error) {
      toast.error("Server error while fetching approved reviews.");
    }
  };

  const handleAction = async (reviewId, action) => {
    try {
      const token = await getAdminToken();
      const { data } = await axios.post(
        `${backendUrl}/api/admin/review-status/${reviewId}`,
        { action },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (data.success) {
        toast.success(data.message);
        fetchApprovedReviews();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error("Action failed. Please try again.");
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, index) => (
      <span
        key={index}
        className={`text-lg ${
          index < rating ? 'text-yellow-400' : 'text-gray-300'
        }`}
      >
        ★
      </span>
    ));
  };

  useEffect(() => {
    fetchApprovedReviews();
  }, []);

  return (
    <div className="p-4 md:p-8">
      <h2 className="pb-4 text-xl font-semibold text-gray-800">
        Approved Reviews
      </h2>

      <div className="overflow-auto border rounded-md bg-white shadow">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-100 text-gray-700">
            <tr>
              <th className="p-3">Review</th>
              <th className="p-3">User</th>
              <th className="p-3">Rating</th>
              <th className="p-3">Date</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {approvedReviews.length > 0 ? (
              approvedReviews.map((review) => (
                <tr key={review._id} className="hover:bg-gray-50 transition">
                  <td className="p-3">
                    <div className="flex items-start gap-3">
                      <img
                        src={review.image || "https://via.placeholder.com/150"}
                        alt="User"
                        className="w-12 h-12 object-cover rounded-full flex-shrink-0"
                      />
                      <div className="flex-1">
                        <div className="font-medium text-gray-900 mb-1">
                          {review.feedback}
                        </div>
                        <div className="text-xs text-gray-500">
                          Role: {review.role}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="p-3">
                    <div className="font-medium">{review.name}</div>
                  </td>
                  <td className="p-3">
                    <div className="flex items-center gap-1">
                      {renderStars(review.rating)}
                      <span className="ml-1 text-sm text-gray-600">
                        ({review.rating}/5)
                      </span>
                    </div>
                  </td>
                  <td className="p-3">
                    <div className="text-sm text-gray-600">
                      {formatDate(review.createdAt)}
                    </div>
                  </td>
                  <td className="p-3">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 capitalize">
                      {review.status}
                    </span>
                  </td>
                  <td className="p-3">
                    <div className="flex justify-center gap-2">
                      <button
                        onClick={() => handleAction(review._id, "reject")}
                        className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-sm transition-colors"
                        title="Move to rejected"
                      >
                        Reject
                      </button>
                      <button
                        onClick={() => handleAction(review._id, "pending")}
                        className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded text-sm transition-colors"
                        title="Move to pending"
                      >
                        Pending
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="p-8 text-center text-gray-500">
                  <div className="flex flex-col items-center gap-2">
                    <div className="text-4xl">📝</div>
                    <div>No approved reviews found.</div>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Summary Stats */}
      {approvedReviews.length > 0 && (
        <div className="mt-6 bg-white rounded-lg shadow p-4">
          <h3 className="text-lg font-semibold text-gray-800 mb-3">
            Approved Reviews Summary
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-blue-50 p-3 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">
                {approvedReviews.length}
              </div>
              <div className="text-sm text-blue-800">Total Approved</div>
            </div>
            <div className="bg-yellow-50 p-3 rounded-lg">
              <div className="text-2xl font-bold text-yellow-600">
                {approvedReviews.length > 0 
                  ? (approvedReviews.reduce((sum, review) => sum + review.rating, 0) / approvedReviews.length).toFixed(1)
                  : '0'
                }
              </div>
              <div className="text-sm text-yellow-800">Average Rating</div>
            </div>
            <div className="bg-green-50 p-3 rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {approvedReviews.filter(review => review.rating >= 4).length}
              </div>
              <div className="text-sm text-green-800">4+ Star Reviews</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ApproveReviews;