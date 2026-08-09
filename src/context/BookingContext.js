import React, { createContext, useContext, useState } from 'react';

const BookingContext = createContext();

export const BookingProvider = ({ children }) => {
  const [activeBooking, setActiveBooking] = useState(null);
  const [allBookings, setAllBookings] = useState([]);

  const addBooking = (newBookingData) => {
    const randomQueueNum = Math.floor(Math.random() * 25) + 5;
    const randomAhead = Math.floor(Math.random() * 4) + 1;
    const randomMins = Math.floor(Math.random() * 30) + 15;

    const formattedBooking = {
      id: `bkn-${Date.now().toString().slice(-4)}`,
      queueNo: `#${randomQueueNum}`,
      patientsAhead: randomAhead,
      estimatedTime: `In ${randomMins} mins • ${new Date(Date.now() + randomMins * 60000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
      status: 'Active',
      bookingTime: new Date().toISOString(),
      ...newBookingData,
    };

    setActiveBooking(formattedBooking);
    setAllBookings((prev) => [formattedBooking, ...prev]);
    return formattedBooking;
  };

  const cancelBooking = (bookingId) => {
    if (activeBooking && activeBooking.id === bookingId) {
      setActiveBooking(null);
    }
    setAllBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, status: 'Cancelled' } : b))
    );
  };

  return (
    <BookingContext.Provider
      value={{
        activeBooking,
        allBookings,
        addBooking,
        cancelBooking,
        setActiveBooking,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
};

export const useBooking = () => {
  const context = useContext(BookingContext);
  if (!context) {
    return {
      activeBooking: null,
      allBookings: [],
      addBooking: () => {},
      cancelBooking: () => {},
    };
  }
  return context;
};
