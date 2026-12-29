import { storage } from './storage';

export interface ClassMember {
  id: string;
  nickname: string;
  avatar: string;
  score: number;
  solved: number;
  joinedAt: string;
}

export interface ClassRoom {
  code: string;
  name: string;
  ownerId: string;
  teamGoal: number;
  members: ClassMember[];
  createdAt: string;
}

export function generateClassCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export function loadClasses(): ClassRoom[] {
  return storage.get<ClassRoom[]>('classes', []);
}

export function createClass(name: string, ownerId: string, teamGoal = 20): ClassRoom {
  const room: ClassRoom = {
    code: generateClassCode(),
    name: name.trim() || 'BrainTrail Class',
    ownerId,
    teamGoal,
    members: [],
    createdAt: new Date().toISOString(),
  };
  storage.set('classes', [room, ...loadClasses()]);
  return room;
}

export function joinClass(
  code: string,
  member: { id: string; nickname: string; avatar: string },
): ClassRoom | null {
  const normalized = code.trim().toUpperCase();
  const classes = loadClasses();
  const idx = classes.findIndex((c) => c.code === normalized);
  if (idx === -1) return null;
  const room = classes[idx];
  const exists = room.members.some((m) => m.id === member.id);
  const nextRoom: ClassRoom = exists
    ? room
    : {
        ...room,
        members: [
          ...room.members,
          { ...member, score: 0, solved: 0, joinedAt: new Date().toISOString() },
        ],
      };
  classes[idx] = nextRoom;
  storage.set('classes', classes);
  return nextRoom;
}

export function removeStudent(code: string, studentId: string): ClassRoom | null {
  const classes = loadClasses();
  const idx = classes.findIndex((c) => c.code === code);
  if (idx === -1) return null;
  const nextRoom: ClassRoom = {
    ...classes[idx],
    members: classes[idx].members.filter((m) => m.id !== studentId),
  };
  classes[idx] = nextRoom;
  storage.set('classes', classes);
  return nextRoom;
}
