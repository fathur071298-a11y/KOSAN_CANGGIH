import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '@/stores/auth-store';

export function useSocket() {
  const socketRef = useRef<Socket | null>(null);
  const user = useAuthStore((state) => state.user);

  useEffect(() => {
    if (!user) return;

    socketRef.current = io('/notifications', {
      query: { userId: user.id },
      transports: ['websocket'],
    });

    return () => {
      socketRef.current?.disconnect();
    };
  }, [user]);

  return socketRef.current;
}
