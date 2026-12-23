import rawData from './portfolio.json';

export type ProjectCategory = 'all' | 'saas' | 'enterprise';
export type ExperienceFilter = 'all' | 'leadership' | 'quality';
export type DemoKey = 'qc' | 'lidar';

export interface ProjectScreenshot {
  file: string;
  label: string;
  caption: string;
  aspect: 'desktop' | 'mobile';
}

export interface Project {
  slug: string;
  title: string;
  subtitle: string;
  category: Exclude<ProjectCategory, 'all'>;
  categoryLabel: string;
  badge: string;
  liveUrl: string | null;
  repoUrl: string | null;
  repoLabel: string;
  demoKey: DemoKey | null;
  summary: string;
  architectureNote: string;
  stack: string[];
  highlights: string[];
  cvBullet: string;
  screenshots: ProjectScreenshot[];
}

export interface ExperienceRole {
  title: string;
  period: string;
  group: Exclude<ExperienceFilter, 'all'>;
  groupLabel: string;
  current: boolean;
  highlights: string[];
}

export interface EducationItem {
  institution: string;
  location: string;
  degree: string;
  period: string;
  status: string;
  detail: string;
}

export interface SkillPillar {
  id: 'frontend' | 'backend' | 'security' | 'ops';
  title: string;
  icon: 'layout' | 'database' | 'shield' | 'compass';
  skills: string[];
}

export interface QcRow {
  id: number;
  name: string;
  shift: 'M' | 'N' | 'ON';
  passed: number;
  failed: number;
  target: number;
  rate: number;
}

export interface QcUser {
  id: string;
  name: string;
  role: 'Admin' | 'SSV' | 'SV' | 'QC';
  shift: 'ALL' | 'M' | 'N' | 'ON';
  scope: string;
}

export interface QcAuditItem {
  id: string;
  shift: 'M' | 'N' | 'ON';
  target: string;
  actor: string;
  action: string;
  kind: 'delete' | 'edit' | 'restore';
  delta: string;
  reason: string;
  restored: boolean;
}

export interface LidarTask {
  id: string;
  campaign: string;
  daysAgo: number;
  date: string;
  artifacts: number;
  attribute: number;
  total: number;
}

export const portfolioData = rawData as {
  profile: {
    name: string;
    initials: string;
    shortRole: string;
    title: string;
    company: string;
    location: string;
    phone: string;
    email: string;
    portfolioUrl: string;
    linkedin: string;
    github: string;
    languages: string;
    militaryStatus: string;
    statusText: string;
    headline: string;
    summary: string;
    heroBio: string;
    cvFileName: string;
  };
  kpis: Array<{ value: string; label: string; detail: string }>;
  aboutPillars: Array<{
    icon: 'compass' | 'bar-chart' | 'code';
    tone: 'accent' | 'gold';
    title: string;
    description: string;
  }>;
  projects: Project[];
  experience: {
    company: string;
    location: string;
    mode: string;
    roles: ExperienceRole[];
  };
  education: EducationItem[];
  skillPillars: SkillPillar[];
  demoData: {
    qc: {
      title: string;
      subtitle: string;
      user: string;
      pass: string;
      roleLabel: string;
      rows: QcRow[];
      users: QcUser[];
      audit: QcAuditItem[];
    };
    lidar: {
      title: string;
      subtitle: string;
      user: string;
      pass: string;
      roleLabel: string;
      tasks: LidarTask[];
    };
  };
};
