import React, { useEffect, useState, useContext } from "react";
import { AppContext } from "../../../client/src/context/AppContext";
import axios from "axios";
import { toast } from "react-toastify";
import VideoPlayer from "../../../client/src/components/VideoPlayer";
import { useNavigate } from "react-router-dom";

const PendingReviews = () => {
  const { backendUrl, getAdminToken } = useContext(AppContext);
  const [pendingReviews, setPendingReviews] = useState([]);
  const navigate = useNavigate();

  const fetchPendingReviews = async () => {
    try {
      const token = await getAdminToken();
      const { data } = await axios.get(
        `${backendUrl}/api/admin/pending-reviews`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      console.log(data);

      if (data.success) {
        setPendingReviews(data.feedback);
      } else {
        toast.error("Failed to fetch courses.");
      }
    } catch (error) {
      toast.error("Server error while fetching courses.");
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
        fetchPendingReviews();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error("Action failed. Please try again.");
    }
  };

  useEffect(() => {
    fetchPendingReviews();
  }, []);

  return (
    <div className="p-4 md:p-8">
      <h2 className="pb-4 text-xl font-semibold text-gray-800">
        Pending Reviews
      </h2>

      <div className="overflow-auto border rounded-md bg-white shadow">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-100 text-gray-700">
            <tr>
              <th className="p-3">Review</th>
              <th className="p-3">User</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {pendingReviews.length > 0 ? (
              pendingReviews.map((review) => (
                <tr key={review._id} className="hover:bg-gray-100 transition">
                  <td className="p-3 flex items-center gap-3">
                    <img
                      src={review.image || "https://via.placeholder.com/150"}
                      alt="User"
                      className="w-12 h-12 object-cover rounded-full"
                    />
                    <div>
                      <div className="font-medium">{review.feedback}</div>
                      <div className="text-sm text-gray-500">
                        Rating: {review.rating}/5
                      </div>
                    </div>
                  </td>
                  <td className="p-3">{review.name}</td>
                  <td className="p-3 capitalize">{review.status}</td>
                  <td className="p-3">
                    <div className="flex justify-center gap-2">
                      <button
                        onClick={() => handleAction(review._id, "approve")}
                        className="bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded text-sm"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleAction(review._id, "reject")}
                        className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-sm"
                      >
                        Reject
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="p-4 text-center text-gray-500">
                  No pending reviews found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PendingReviews;
