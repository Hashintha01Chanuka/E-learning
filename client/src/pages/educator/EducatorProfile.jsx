// EducatorProfile.jsx (example)
import { useState,useContext } from "react";
import axios from "axios";
import { AppContext } from "../../context/AppContext";
import { toast } from 'react-toastify'

const EducatorProfile = () => {
  const [emailSender, setEmailSender] = useState("");
  const [emailPassword, setEmailPassword] = useState("");

  const { backendUrl,getToken } = useContext(AppContext)

  const handleSave = async (e) => {
  e.preventDefault();
  try {
     const token = await getToken();
    await axios.put(backendUrl + '/api/educator/update-email-config', {
      emailSender,
      emailPassword,
    }, { headers: { Authorization: `Bearer ${token}` } });
     toast.success('Email configuration saved successfully!');
  } catch (error) {
    console.error(error);
     toast.error('Failed to save email configuration');
  }
};



  return (
    <div className="h-screen overflow-scroll flex flex-col items-start justify-start md:p-8 p-4 pt-8">
      <form
        onSubmit={handleSave}
        className="flex flex-col gap-4 max-w-md w-full text-gray-700"
      >
        <div className="flex flex-col gap-1">
          <p className="font-medium">Gmail Address</p>
          <input
            type="email"
            placeholder="Enter your Gmail"
            value={emailSender}
            onChange={(e) => setEmailSender(e.target.value)}
            className="outline-none md:py-2.5 py-2 px-3 rounded border border-gray-400"
            required
          />
        </div>

        <div className="flex flex-col gap-1">
          <p className="font-medium">App Password</p>
          <input
            type="password"
            placeholder="Enter app password"
            value={emailPassword}
            onChange={(e) => setEmailPassword(e.target.value)}
            className="outline-none md:py-2.5 py-2 px-3 rounded border border-gray-400"
            required
          />
        </div>

        <button
          type="submit"
          className="bg-green-600 text-white w-max py-2.5 px-8 rounded-full mt-4"
        >
          Save
        </button>
      </form>
    </div>
  );
};

export default EducatorProfile;
