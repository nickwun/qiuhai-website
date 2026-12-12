export interface Project {
  title: string;
  description: string;
  status: "已发布" | "持续更新" | "建设中";
  link: string | null;
  linkLabel: string | null;
  featured: boolean;
  order: number;
  purchaseControlled?: boolean;
}

export const PROJECTS: readonly Project[] = [
  {
    title: "秋海的个人网站",
    description: "用于按年份归档公开文章、整理精选脉络的静态个人站点。",
    status: "持续更新",
    link: "/articles/",
    linkLabel: "浏览文章归档",
    featured: false,
    order: 1,
  },
];

export const getProjects = () => [...PROJECTS].sort((a, b) => a.order - b.order);
