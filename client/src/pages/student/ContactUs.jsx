import React, { useState } from 'react';
import contactus from '../../assets/contactus.png';
import phone from '../../assets/phone.png';
import email from '../../assets/email.png';
import Footer from '../../components/students/Footer';

function ContactUs() {
  const [success, setSuccess] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    const form = e.target;
    const formData = new FormData(form);

    formData.append('access_key', 'a91e2cee-b271-4601-820c-e9dc902ea7d3');

    const object = Object.fromEntries(formData);
    const json = JSON.stringify(object);

    const res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: json,
    }).then((res) => res.json());

    if (res.success) {
      setSuccess(true);
      form.reset(); // Clear the form
    }
  };

  return (
    <>
      <div id="contact-us" className="container mx-auto px-4 py-14 mt-20">
        <div className="flex flex-col md:flex-row gap-10 items-center justify-center">
          {/* Left Side - Image & Decorative */}
          <div className="relative w-full md:w-1/2 flex justify-center items-center">
            <div className="absolute -top-8 -left-8 w-40 h-40 bg-green-100 rounded-full blur-2xl opacity-60 z-0"></div>
            <img
              src={contactus}
              alt="Contact Illustration"
              className="w-80 md:w-96 object-contain relative z-10 drop-shadow-xl rounded-2xl border-4 border-white"
            />
            <div className="absolute bottom-0 right-0 w-24 h-24 bg-cyan-100 rounded-full blur-2xl opacity-60 z-0"></div>
          </div>

          {/* Right Side - Form */}
          <div className="bg-white/90 shadow-2xl rounded-2xl p-10 w-full md:w-1/2 border border-green-100 relative z-10">
            {/* Contact Info */}
            <div className="flex flex-col md:flex-row items-center md:justify-between gap-4 mb-8">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-green-50">
                  <img src={phone} alt="Phone Icon" className="w-6" />
                </span>
                <p className="text-gray-700 text-base font-medium">071 234 56 78</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-cyan-50">
                  <img src={email} alt="Email Icon" className="w-6" />
                </span>
                <p className="text-gray-700 text-base font-medium">info@mindup.lk</p>
              </div>
            </div>

            {/* Form */}
            <form className="space-y-6" onSubmit={onSubmit}>
              {/* First Name and Last Name */}
              <div className="flex flex-col md:flex-row gap-4">
                <div className="w-full">
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    First Name
                  </label>
                  <input
                    name="first_name"
                    type="text"
                    placeholder="First Name"
                    required
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 transition duration-200 bg-gray-50"
                  />
                </div>
                <div className="w-full">
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Last Name
                  </label>
                  <input
                    name="last_name"
                    type="text"
                    placeholder="Last Name"
                    required
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 transition duration-200 bg-gray-50"
                  />
                </div>
              </div>

              {/* Email and Mobile */}
              <div className="flex flex-col md:flex-row gap-4">
                <div className="w-full">
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Email
                  </label>
                  <input
                    name="email"
                    type="email"
                    placeholder="Email"
                    required
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 transition duration-200 bg-gray-50"
                  />
                </div>
                <div className="w-full">
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Mobile
                  </label>
                  <input
                    name="phone"
                    type="tel"
                    placeholder="Mobile No"
                    required
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 transition duration-200 bg-gray-50"
                  />
                </div>
              </div>

              {/* Message */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Message
                </label>
                <textarea
                  name="message"
                  placeholder="Enter your message"
                  rows="4"
                  required
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 transition duration-200 bg-gray-50"
                ></textarea>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full px-8 py-4 text-base font-semibold rounded-lg bg-gradient-to-r from-green-600 to-cyan-600 text-white shadow-lg hover:from-cyan-600 hover:to-green-600 hover:shadow-xl transition-all duration-300 active:scale-95"
              >
                Send Us A Message
              </button>

              {/* Success Message */}
              {success && (
                <p className="text-green-600 text-sm mt-4">
                  Your message has been sent successfully!
                </p>
              )}
            </form>

            {/* Decorative bottom right blob */}
            <div className="absolute -bottom-8 -right-8 w-32 h-32 bg-green-100 rounded-full blur-2xl opacity-50 z-0"></div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}

export default ContactUs;
