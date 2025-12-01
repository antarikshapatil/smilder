import { Issue, IssuePriority, Material, ProjectStats, Task, TaskStatus, User } from './types';

export const CURRENT_USER_OWNER: User = {
  id: 'u1',
  name: 'Alexandra Sterling',
  email: 'alex@infracore.com',
  role: 'OWNER',
  jobTitle: 'Project Director',
  avatar: 'https://picsum.photos/100/100',
  status: 'ACTIVE'
};

export const CURRENT_USER_ENGINEER: User = {
  id: 'u2',
  name: 'Rajiv Kumar',
  email: 'rajiv@infracore.com',
  role: 'SITE_ENGINEER',
  jobTitle: 'Senior Site Engineer',
  avatar: 'https://picsum.photos/101/101',
  status: 'ACTIVE'
};

export const MOCK_TASKS: Task[] = [
  {
    id: 't1',
    projectId: 'p1',
    title: 'Pour Foundation Block C',
    location: 'Zone A - Sector 4',
    status: TaskStatus.IN_PROGRESS,
    assigneeId: 'u2',
    startDate: '2023-10-25',
    endDate: '2023-10-30',
    chatHistory: [
      { id: 'm1', userId: 'u1', text: 'Ensure the mix ratio is 1:2:4 strictly.', timestamp: new Date(Date.now() - 86400000).toISOString() },
      { id: 'm2', userId: 'u2', text: 'Confirmed. Truck arrived at 0900.', timestamp: new Date(Date.now() - 80000000).toISOString() }
    ]
  },
  {
    id: 't2',
    projectId: 'p1',
    title: 'HVAC Duct Installation',
    location: 'Floor 3',
    status: TaskStatus.BLOCKED,
    assigneeId: 'u2',
    startDate: '2023-11-01',
    endDate: '2023-11-15',
    chatHistory: [
      { id: 'm3', userId: 'u2', text: 'Missing simplified drawings for the corner vent.', timestamp: new Date(Date.now() - 3600000).toISOString() }
    ]
  }
];

export const MOCK_ISSUES: Issue[] = [
  {
    id: 'i1',
    title: 'Cracked Retaining Wall',
    location: { lat: 28.7041, lng: 77.1025, name: 'North Boundary' },
    priority: IssuePriority.HIGH,
    status: 'OPEN',
    imageUrl: 'https://picsum.photos/400/300',
    description: 'Structural crack observed after heavy rain.',
    reportedBy: 'Rajiv Kumar',
    reporterId: 'u2',
    timestamp: new Date().toISOString()
  },
  {
    id: 'i2',
    title: 'Delay in Steel Delivery',
    location: { lat: 28.7041, lng: 77.1025, name: 'Gate 2' },
    priority: IssuePriority.MEDIUM,
    status: 'OPEN',
    imageUrl: 'https://picsum.photos/401/300',
    description: 'Truck stuck at customs.',
    reportedBy: 'Logistics Team',
    reporterId: 'u3',
    timestamp: new Date(Date.now() - 10000000).toISOString()
  }
];

export const MOCK_INVENTORY: Material[] = [
  { id: 'mat1', name: 'Cement (OPC 53)', unit: 'Bags', currentStock: 450, reorderLevel: 200, pricePerUnit: 350 },
  { id: 'mat2', name: 'TMT Steel Bars 12mm', unit: 'Tonnes', currentStock: 12, reorderLevel: 15, pricePerUnit: 55000 },
  { id: 'mat3', name: 'River Sand', unit: 'Cubic Ft', currentStock: 2000, reorderLevel: 500, pricePerUnit: 60 },
];

export const MOCK_STATS: ProjectStats = {
  plannedProgress: [0, 10, 25, 40, 55, 70, 85, 100],
  actualProgress: [0, 8, 20, 35, 48, 65, 80], // Slightly behind
  budget: 5000000,
  spent: 3200000,
  spi: 0.92, // Schedule Performance Index < 1 means behind schedule
  cpi: 0.98  // Cost Performance Index < 1 means over budget
};