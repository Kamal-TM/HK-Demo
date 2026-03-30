'use client';

import React, { useState, useRef } from 'react';
import { X, Loader2 } from 'lucide-react';
import Image from 'next/image';
import logoImage from "@/components/homePage/assets/logo.png";
import PhoneInput from './PhoneInput';
import { parsePhoneNumber } from 'libphonenumber-js';
import { motion } from 'framer-motion';
import { FaWhatsapp } from 'react-icons/fa';
import { Phone } from "lucide-react";
import { useUI } from "../../app/context/UIContext";




interface ScheduleVisitModalProps {
  onClose: () => void;
}

interface FormErrors {
  name?: string;
  email?: string;
  phoneNumber?: string;
  visitDate?: string;
}

export default function ScheduleVisitModal({ onClose }: ScheduleVisitModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState<string | undefined>();
  const [visitDate, setVisitDate] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const validateForm = (): FormErrors => {
    const newErrors: FormErrors = {};

    if (!name.trim()) {
      newErrors.name = "Name is required.";
    }

    if (email.trim() && !/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = "Email address is invalid.";
    }

    if (!phoneNumber) {
      newErrors.phoneNumber = "Phone number is required.";
    } else if (phoneNumber.length < 10) {
      newErrors.phoneNumber = "Phone number is invalid.";
    }

    if (!visitDate) {
      newErrors.visitDate = "Visit date is required.";
    }

    return newErrors;
  };
  const handleContactClick = (e: React.MouseEvent) => {
    e.preventDefault();
    window.location.href = 'tel:+919940366555';
  };
  const handleWhatsApp = () => {
    const message = encodeURIComponent(`Hi! I'd like to schedule a visit. My name is ${name}.`);
    window.open(`https://wa.me/919940366555?text=${message}`, '_blank');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateForm();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length === 0) {
      setIsLoading(true);

      try {
        if (formRef.current) {
          const parsedPhoneNumber = phoneNumber ? parsePhoneNumber(phoneNumber) : null;
          const nationalNumber = parsedPhoneNumber ? parsedPhoneNumber.nationalNumber : '';
          const countryCode = parsedPhoneNumber ? `+${parsedPhoneNumber.countryCallingCode}` : '';

          const hiddenFields = [
            { name: 'zf_referrer_name', value: 'schedule visit modal' },
            { name: 'zf_redirect_url', value: 'http://localhost:3000/contact?submission=success' },
            { name: 'zc_gad', value: '' },
            { name: 'SingleLine', value: name },
            { name: 'Email', value: email || 'not-provided@example.com' },
            { name: 'PhoneNumber_countrycode', value: nationalNumber },
            { name: 'PhoneNumber_countrycodeval', value: countryCode },
            { name: 'MultipleChoice', value: 'Schedule Visit' },
          ];

          hiddenFields.forEach(field => {
            const input = document.createElement('input');
            input.type = 'hidden';
            input.name = field.name;
            input.value = field.value;
            formRef.current?.appendChild(input);
          });

          formRef.current.submit();

          setIsLoading(false);
          setIsSubmitted(true);

          setTimeout(() => {
            onClose();
          }, 2000);
        }
      } catch (error) {
        console.error('Error submitting form:', error);
        setIsLoading(false);
      }
    }
  };

  if (isSubmitted) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/40 z-[9999] flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-white rounded-2xl shadow-2xl w-full max-w-md flex flex-col relative"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="bg-green-600 p-6 text-center rounded-t-2xl">
            <button onClick={onClose} className="absolute top-3 right-3 text-white/70 hover:text-white transition-colors">
              <X size={24} />
            </button>
            <h2 className="text-2xl font-bold text-white">Thank You!</h2>
            <p className="text-white/90">Your visit has been scheduled</p>
            <div className="flex justify-center mt-3">
              <Image src={logoImage} alt="Home Konnect Logo" width={150} height={33} />
            </div>
          </div>
          <div className="p-8 text-center">
            <p className="text-green-600 font-semibold">We'll confirm your visit shortly!</p>
          </div>
        </motion.div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/40 z-[9999] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md flex flex-col relative"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-green-600 p-6 text-center rounded-t-2xl">
          <button onClick={onClose} className="absolute top-3 right-3 text-white/70 hover:text-white transition-colors">
            <X size={24} />
          </button>
          <h2 className="text-2xl font-bold text-white">Schedule a Visit</h2>
          <p className="text-white/90">Book your property tour</p>
          <div className="flex justify-center mt-3">
            <Image src={logoImage} alt="Home Konnect Logo" width={150} height={33} />
          </div>
        </div>

        <form
          ref={formRef}
          onSubmit={handleSubmit}
          action="https://forms.zohopublic.com/homekonnect/form/WebsiteContactUs/formperma/_hbZ2ZMpbsQPSWhtCjiGO5ynCgJjqYqrwRgBGZJggkY/htmlRecords/submit"
          method="POST"
          acceptCharset="UTF-8"
          encType="multipart/form-data"
          className="p-8 space-y-4"
          noValidate
        >
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <input
              type="text"
              placeholder="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={`w-full p-3 border ${errors.name ? 'border-red-500' : 'border-gray-300'} rounded-2xl focus:ring-2 focus:ring-green-500 focus:border-green-500 shadow-sm focus:shadow-md transition-all`}
            />
            {errors.name && <p className="text-red-500 text-xs mt-1 ml-2">{errors.name}</p>}
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <PhoneInput
              value={phoneNumber}
              onChange={setPhoneNumber}
              error={errors.phoneNumber}
            />
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <input
              type="email"
              placeholder="Email (Optional)"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={`w-full p-3 border ${errors.email ? 'border-red-500' : 'border-gray-300'} rounded-2xl focus:ring-2 focus:ring-green-500 focus:border-green-500 shadow-sm focus:shadow-md transition-all`}
            />
            {errors.email && <p className="text-red-500 text-xs mt-1 ml-2">{errors.email}</p>}
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
            <input
              type="date"
              value={visitDate}
              onChange={(e) => setVisitDate(e.target.value)}
              className={`w-full p-3 border ${errors.visitDate ? 'border-red-500' : 'border-gray-300'} rounded-2xl focus:ring-2 focus:ring-green-500 focus:border-green-500 shadow-sm focus:shadow-md transition-all`}
            />
            {errors.visitDate && <p className="text-red-500 text-xs mt-1 ml-2">{errors.visitDate}</p>}
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="flex gap-3">
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 bg-green-600 text-white font-bold py-3 px-4 rounded-2xl hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin mr-2" />
                  Scheduling...
                </>
              ) : (
                'Schedule Visit'
              )}
            </button>

            {/* <button
              type="button"
              onClick={handleWhatsApp}
              className="flex-1 bg-green-500 text-white font-bold py-3 px-4 rounded-2xl hover:bg-green-600 transition-colors flex items-center justify-center"
              title="Contact via WhatsApp"
            >
              <FaWhatsapp className="h-5 w-5 mr-2" />
              WhatsApp
            </button> */}
            <motion.button
              onClick={handleContactClick}
              whileTap={{ scale: 0.95 }}
              whileHover={{ scale: 1.1 }}
              className="p-3 bg-green-100 text-green-600 rounded-full sm:p-3.5"
            >
              <Phone size={16} />

            </motion.button>

          </motion.div>

          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} className="text-xs text-center text-gray-500 pt-2">
            By proceeding, you agree with our <a href="/privacy-policy" className="text-green-600 underline">Privacy Policy</a> and <a href="/terms-of-use" className="text-green-600 underline">Terms Of Use</a>
          </motion.p>
        </form>
      </motion.div>
    </motion.div>
  );
}
