export type Role = 'OWNER' | 'EXECUTIVE' | 'SITE_ENGINEER';
export type UserStatus = 'PENDING' | 'ACTIVE' | 'REJECTED';

export enum TaskStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  BLOCKED = 'BLOCKED'
}

export enum IssuePriority {
  LOW = 'LOW',     // Green
  MEDIUM = 'MEDIUM', // Amber
  HIGH = 'HIGH'    // Red
}

export type ProjectStatus = 'PLANNING' | 'ONGOING' | 'ON_HOLD' | 'COMPLETED';

export interface Company {
  id: string; // CID (e.g., SMILD-8392)
  name: string;
  ownerId: string;
  establishedDate: string;
}

export interface Blueprint {
  id: string;
  name: string; // e.g. "Floor 1", "Site Plan"
  url: string;
}

export interface Project {
  id: string;
  name: string;
  location: string;
  stage: ProjectStatus;
  startDate: string;
  endDate: string;
  budget: number;
  blueprints: Blueprint[]; 
  progress: number; // 0-100
  backgroundImage?: string;
  companyId: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phoneNumber?: string;
  password?: string;
  role: Role;
  jobTitle: string;
  avatar: string;
  status: UserStatus;
  forceChangePassword?: boolean;
  companyId?: string;
}

export interface Message {
  id: string;
  userId: string;
  text: string;
  timestamp: string;
  hasAttachment?: boolean;
  attachmentType?: 'IMAGE' | 'AUDIO';
}

export interface Task {
  id: string;
  projectId: string;
  title: string;
  location: string;
  status: TaskStatus;
  assigneeId: string;
  startDate: string; // ISO String
  endDate: string;   // ISO String
  chatHistory: Message[];
  color?: string;
}

export interface Issue {
  id: string;
  title: string;
  location: { lat: number; lng: number; name: string };
  floorName?: string;
  priority: IssuePriority;
  status: 'OPEN' | 'RESOLVED';
  imageUrl?: string;
  audioUrl?: string; // Voice note
  description: string;
  reportedBy: string;
  reporterId: string;
  timestamp: string;
  resolutionNotes?: string;
  resolvedAt?: string;
  resolvedBy?: string;
  projectId?: string;
}

export interface Material {
  id: string;
  name: string;
  unit: string;
  currentStock: number;
  reorderLevel: number;
  pricePerUnit: number;
  companyId?: string;
}

export interface Order {
  id: string;
  materialId: string;
  materialName: string;
  projectId?: string;
  quantity: number;
  totalCost: number;
  vendor: string;
  status: 'PENDING' | 'APPROVED' | 'DELIVERED';
  timestamp: string;
}

export interface Machine {
  id: string;
  name: string;
  status: 'WORKING' | 'IDLE' | 'BREAKDOWN';
  projectId?: string;
}

export interface AttendanceLog {
  id: string;
  userId: string;
  projectId?: string;
  machineId?: string; // If null, it's human attendance
  machineName?: string;
  timestamp: string;
  type: 'CHECK_IN' | 'CHECK_OUT' | 'WORKING' | 'IDLE' | 'BREAKDOWN';
  location: string;
  method: 'FACE_SCAN' | 'MANUAL' | 'GPS';
  imageUrl?: string;
}

export interface ProjectStats {
  plannedProgress: number[];
  actualProgress: number[];
  budget: number;
  spent: number;
  spi: number;
  cpi: number;
}

export interface Chat {
  id: string;
  participants: string[]; // userIds
  messages: Message[];
  lastUpdated: string;
}