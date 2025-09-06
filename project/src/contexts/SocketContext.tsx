import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuth } from './AuthContext';

interface LocationUpdate {
  journeyId: string;
  location: {
    lat: number;
    lng: number;
  };
  passengerCount?: number;
  timestamp: string;
}

interface SocketContextType {
  socket: Socket | null;
  joinJourney: (journeyId: string) => void;
  leaveJourney: (journeyId: string) => void;
  sendLocationUpdate: (data: LocationUpdate) => void;
  onLocationUpdate: (callback: (data: LocationUpdate) => void) => void;
}

const SocketContext = createContext<SocketContextType | undefined>(undefined);

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

export const SocketProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const { token } = useAuth();

  useEffect(() => {
    if (token) {
      const newSocket = io('http://localhost:3001', {
        auth: {
          token
        }
      });

      setSocket(newSocket);

      newSocket.on('connect', () => {
        console.log('Connected to server');
      });

      newSocket.on('disconnect', () => {
        console.log('Disconnected from server');
      });

      return () => {
        newSocket.close();
      };
    }
  }, [token]);

  const joinJourney = (journeyId: string) => {
    if (socket) {
      socket.emit('join-journey', journeyId);
    }
  };

  const leaveJourney = (journeyId: string) => {
    if (socket) {
      socket.emit('leave-journey', journeyId);
    }
  };

  const sendLocationUpdate = (data: LocationUpdate) => {
    if (socket) {
      socket.emit('location-update', data);
    }
  };

  const onLocationUpdate = (callback: (data: LocationUpdate) => void) => {
    if (socket) {
      socket.on('location-updated', callback);
    }
  };

  const value = {
    socket,
    joinJourney,
    leaveJourney,
    sendLocationUpdate,
    onLocationUpdate
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};