import { create } from 'zustand';
import { ME } from '../api/db';

interface SessionState {
  userId: string;
}

export const useSession = create<SessionState>(() => ({ userId: ME }));
