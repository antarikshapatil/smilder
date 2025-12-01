import { User, Task, Issue, Material, ProjectStats, AttendanceLog, TaskStatus, IssuePriority, Project, Order, Machine, Chat, Company } from '../types';

// Initial Seed Data - PRODUCTION MODE (Empty except Owner)
const INITIAL_COMPANY: Company = {
    id: 'SMILD-2024',
    name: "Smilders HQ",
    ownerId: 'u1',
    establishedDate: new Date().toISOString()
};

const INITIAL_USERS: User[] = [
  {
    id: 'u1',
    name: 'Alexandra Sterling',
    email: 'alex@smilders.com',
    phoneNumber: '+91 98765 43210',
    password: 'admin',
    role: 'OWNER',
    jobTitle: 'Chairman',
    avatar: 'https://ui-avatars.com/api/?name=Alexandra+Sterling&background=F59E0B&color=fff',
    status: 'ACTIVE',
    forceChangePassword: true,
    companyId: 'SMILD-2024'
  }
];

// Empty arrays for fresh deployment
const INITIAL_PROJECTS: Project[] = [];
const INITIAL_TASKS: Task[] = [];
const INITIAL_MACHINES: Machine[] = [];
const INITIAL_ISSUES: Issue[] = [];
const INITIAL_INVENTORY: Material[] = [];
const INITIAL_ORDERS: Order[] = [];
const INITIAL_ATTENDANCE: AttendanceLog[] = [];
const INITIAL_CHATS: Chat[] = [];

const KEYS = {
  COMPANY: 'smilders_company',
  USERS: 'smilders_users',
  PROJECTS: 'smilders_projects',
  TASKS: 'smilders_tasks',
  ISSUES: 'smilders_issues',
  INVENTORY: 'smilders_inventory',
  ORDERS: 'smilders_orders',
  ATTENDANCE: 'smilders_attendance',
  MACHINES: 'smilders_machines',
  CHATS: 'smilders_chats'
};

export const db = {
  init: () => {
    if (!localStorage.getItem(KEYS.COMPANY)) localStorage.setItem(KEYS.COMPANY, JSON.stringify([INITIAL_COMPANY]));
    if (!localStorage.getItem(KEYS.USERS)) localStorage.setItem(KEYS.USERS, JSON.stringify(INITIAL_USERS));
    if (!localStorage.getItem(KEYS.PROJECTS)) localStorage.setItem(KEYS.PROJECTS, JSON.stringify(INITIAL_PROJECTS));
    if (!localStorage.getItem(KEYS.TASKS)) localStorage.setItem(KEYS.TASKS, JSON.stringify(INITIAL_TASKS));
    if (!localStorage.getItem(KEYS.MACHINES)) localStorage.setItem(KEYS.MACHINES, JSON.stringify(INITIAL_MACHINES));
    if (!localStorage.getItem(KEYS.ISSUES)) localStorage.setItem(KEYS.ISSUES, JSON.stringify(INITIAL_ISSUES));
    if (!localStorage.getItem(KEYS.INVENTORY)) localStorage.setItem(KEYS.INVENTORY, JSON.stringify(INITIAL_INVENTORY));
    if (!localStorage.getItem(KEYS.ORDERS)) localStorage.setItem(KEYS.ORDERS, JSON.stringify(INITIAL_ORDERS));
    if (!localStorage.getItem(KEYS.ATTENDANCE)) localStorage.setItem(KEYS.ATTENDANCE, JSON.stringify(INITIAL_ATTENDANCE));
    if (!localStorage.getItem(KEYS.CHATS)) localStorage.setItem(KEYS.CHATS, JSON.stringify(INITIAL_CHATS));
  },

  // Company
  getCompanies: (): Company[] => JSON.parse(localStorage.getItem(KEYS.COMPANY) || '[]'),
  
  getCompaniesByOwner: (ownerId: string): Company[] => {
      const all = db.getCompanies();
      return all.filter(c => c.ownerId === ownerId);
  },

  registerCompany: (name: string, ownerId: string): Company => {
      const cid = name.substring(0, 4).toUpperCase() + '-' + Math.floor(1000 + Math.random() * 9000);
      const newCompany: Company = {
          id: cid,
          name: name,
          ownerId: ownerId,
          establishedDate: new Date().toISOString()
      };
      
      const companies = db.getCompanies();
      companies.push(newCompany);
      localStorage.setItem(KEYS.COMPANY, JSON.stringify(companies));
      return newCompany;
  },

  getCompanyById: (cid: string): Company | undefined => {
      const companies = db.getCompanies();
      return companies.find(c => c.id === cid);
  },

  // Users
  getUsers: (companyId?: string): User[] => {
      const users = JSON.parse(localStorage.getItem(KEYS.USERS) || '[]');
      if (companyId) return users.filter((u: User) => u.companyId === companyId);
      return users;
  },
  saveUser: (user: User) => {
    const users = JSON.parse(localStorage.getItem(KEYS.USERS) || '[]');
    const index = users.findIndex((u: User) => u.id === user.id);
    if (index >= 0) users[index] = user; else users.push(user);
    localStorage.setItem(KEYS.USERS, JSON.stringify(users));
  },
  approveUser: (userId: string) => {
      const users = JSON.parse(localStorage.getItem(KEYS.USERS) || '[]');
      const user = users.find((u: User) => u.id === userId);
      if (user) { user.status = 'ACTIVE'; localStorage.setItem(KEYS.USERS, JSON.stringify(users)); }
  },
  rejectUser: (userId: string) => {
    const users = JSON.parse(localStorage.getItem(KEYS.USERS) || '[]').filter((u: User) => u.id !== userId);
    localStorage.setItem(KEYS.USERS, JSON.stringify(users));
  },

  // Projects
  getProjects: (companyId?: string): Project[] => {
      const projects = JSON.parse(localStorage.getItem(KEYS.PROJECTS) || '[]');
      if (companyId) return projects.filter((p: Project) => p.companyId === companyId);
      return projects;
  },
  saveProject: (project: Project) => {
    const projects = JSON.parse(localStorage.getItem(KEYS.PROJECTS) || '[]');
    const index = projects.findIndex((p: Project) => p.id === project.id);
    if (index >= 0) projects[index] = project; else projects.push(project);
    localStorage.setItem(KEYS.PROJECTS, JSON.stringify(projects));
  },
  
  recalcProjectProgress: (projectId: string) => {
      const tasks = db.getTasks(projectId);
      if (tasks.length === 0) return;
      
      const completed = tasks.filter(t => t.status === 'COMPLETED').length;
      const progress = Math.round((completed / tasks.length) * 100);
      
      const projects = JSON.parse(localStorage.getItem(KEYS.PROJECTS) || '[]');
      const project = projects.find((p: Project) => p.id === projectId);
      if (project) {
          project.progress = progress;
          localStorage.setItem(KEYS.PROJECTS, JSON.stringify(projects));
      }
  },

  // Tasks
  getTasks: (projectId?: string): Task[] => {
      const tasks = JSON.parse(localStorage.getItem(KEYS.TASKS) || '[]');
      if (projectId) return tasks.filter((t: Task) => t.projectId === projectId);
      return tasks;
  },
  saveTask: (task: Task) => {
    const tasks = JSON.parse(localStorage.getItem(KEYS.TASKS) || '[]');
    const index = tasks.findIndex((t: Task) => t.id === task.id);
    if (index >= 0) tasks[index] = task; else tasks.push(task);
    localStorage.setItem(KEYS.TASKS, JSON.stringify(tasks));
    db.recalcProjectProgress(task.projectId);
  },

  // Global Chats
  getChats: (userId: string): Chat[] => {
      const chats = JSON.parse(localStorage.getItem(KEYS.CHATS) || '[]');
      return chats.filter((c: Chat) => c.participants.includes(userId));
  },
  saveChat: (chat: Chat) => {
      const chats = JSON.parse(localStorage.getItem(KEYS.CHATS) || '[]');
      const index = chats.findIndex((c: Chat) => c.id === chat.id);
      if (index >= 0) chats[index] = chat; else chats.push(chat);
      localStorage.setItem(KEYS.CHATS, JSON.stringify(chats));
  },

  // Machines
  getMachines: (): Machine[] => JSON.parse(localStorage.getItem(KEYS.MACHINES) || '[]'),
  saveMachine: (machine: Machine) => {
    const machines = db.getMachines();
    const index = machines.findIndex(m => m.id === machine.id);
    if (index >= 0) machines[index] = machine; else machines.push(machine);
    localStorage.setItem(KEYS.MACHINES, JSON.stringify(machines));
  },

  // Issues
  getIssues: (): Issue[] => JSON.parse(localStorage.getItem(KEYS.ISSUES) || '[]'),
  saveIssue: (issue: Issue) => {
    const issues = db.getIssues();
    const index = issues.findIndex(i => i.id === issue.id);
    if (index >= 0) issues[index] = issue; else issues.push(issue);
    localStorage.setItem(KEYS.ISSUES, JSON.stringify(issues));
  },

  // Inventory & Orders
  getInventory: (companyId?: string): Material[] => {
      const items = JSON.parse(localStorage.getItem(KEYS.INVENTORY) || '[]');
      if (companyId) return items.filter((i: Material) => i.companyId === companyId);
      return items;
  },
  saveMaterial: (material: Material) => {
    const inventory = JSON.parse(localStorage.getItem(KEYS.INVENTORY) || '[]');
    const index = inventory.findIndex((m: Material) => m.id === material.id);
    if (index >= 0) inventory[index] = material; else inventory.push(material);
    localStorage.setItem(KEYS.INVENTORY, JSON.stringify(inventory));
  },
  getOrders: (projectId?: string): Order[] => {
      const orders = JSON.parse(localStorage.getItem(KEYS.ORDERS) || '[]');
      if(projectId) return orders.filter((o: Order) => o.projectId === projectId);
      return orders;
  },
  addOrder: (order: Order) => {
    const orders = JSON.parse(localStorage.getItem(KEYS.ORDERS) || '[]');
    orders.push(order);
    localStorage.setItem(KEYS.ORDERS, JSON.stringify(orders));
  },
  markOrderDelivered: (orderId: string) => {
      const orders = JSON.parse(localStorage.getItem(KEYS.ORDERS) || '[]');
      const order = orders.find((o: Order) => o.id === orderId);
      if (order) {
          order.status = 'DELIVERED';
          localStorage.setItem(KEYS.ORDERS, JSON.stringify(orders));
      }
  },

  // Attendance
  getAttendance: (): AttendanceLog[] => JSON.parse(localStorage.getItem(KEYS.ATTENDANCE) || '[]'),
  logAttendance: (log: AttendanceLog) => {
      const logs = db.getAttendance();
      logs.push(log);
      localStorage.setItem(KEYS.ATTENDANCE, JSON.stringify(logs));
  },

  // Analytics & Stats
  getStats: (projectId?: string): ProjectStats => {
      const projects = db.getProjects();
      const orders = db.getOrders();
      
      let targetProjects = projects;
      if (projectId) {
          targetProjects = projects.filter(p => p.id === projectId);
      }

      // Default Stats if no data
      if (targetProjects.length === 0) {
          return {
              budget: 0,
              spent: 0,
              cpi: 1,
              spi: 1,
              plannedProgress: [0, 20, 40, 60, 80, 100],
              actualProgress: [0]
          };
      }

      const totalBudget = targetProjects.reduce((acc, p) => acc + (p.budget || 0), 0);
      
      // Calculate spent from orders associated with these projects
      let totalSpent = 0;
      targetProjects.forEach(p => {
          // In a real app, orders should be filtered by status (e.g. APPROVED/DELIVERED)
          const pOrders = orders.filter(o => o.projectId === p.id);
          totalSpent += pOrders.reduce((sum, o) => sum + o.totalCost, 0);
      });

      // Earned Value (EV) = Budget * %Complete
      const earnedValue = targetProjects.reduce((acc, p) => acc + (p.budget * (p.progress / 100)), 0);
      
      // Planned Value (PV)
      // Approximate PV based on time elapsed vs duration
      const now = Date.now();
      const plannedValue = targetProjects.reduce((acc, p) => {
          const start = new Date(p.startDate).getTime();
          const end = new Date(p.endDate).getTime();
          const totalDuration = end - start;
          if (totalDuration <= 0) return acc + p.budget;
          
          const elapsed = now - start;
          const factor = Math.min(1, Math.max(0, elapsed / totalDuration));
          return acc + (p.budget * factor);
      }, 0);

      const cpi = totalSpent > 0 ? Number((earnedValue / totalSpent).toFixed(2)) : (earnedValue > 0 ? 9.99 : 1);
      const spi = plannedValue > 0 ? Number((earnedValue / plannedValue).toFixed(2)) : 1;

      // S-Curve Generation (Mock/Simplified for visualization)
      const avgProgress = targetProjects.reduce((acc, p) => acc + p.progress, 0) / targetProjects.length;
      
      // Create a simplified S-Curve
      const plannedProgress = [0, 15, 35, 55, 75, 90, 100];
      const actualPoints = Math.max(1, Math.ceil((avgProgress / 100) * plannedProgress.length));
      const actualProgress = Array.from({length: actualPoints}, (_, i) => {
          if (i === actualPoints - 1) return Math.round(avgProgress);
          return Math.round(avgProgress * (i / actualPoints));
      });

      return {
          budget: totalBudget,
          spent: totalSpent,
          cpi,
          spi,
          plannedProgress,
          actualProgress
      };
  }
};