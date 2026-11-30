export type ActivityStatus = "OPEN" | "FULL" | "CLOSED";

export interface Category {
  id: number;
  name: string;
  _count?: { activities: number };
}

export interface Organization {
  id: number;
  name: string;
  phone: string | null;
}

export interface Activity {
  id: number;
  title: string;
  description: string;
  location: string;
  province: string;
  date: string; // ISO string from API
  capacity: number;
  imageUrl: string | null;
  status: ActivityStatus;
  categoryId: number;
  organizationId: number;
  category: Category;
  organization: Organization;
  _count: { registrations: number };
  createdAt: string;
  updatedAt: string;
}

/** Body sent to POST /api/activities and PATCH /api/activities/:id */
export interface ActivityInput {
  title: string;
  description: string;
  location: string;
  province: string;
  date: string;
  capacity: number;
  imageUrl: string;
  status: ActivityStatus;
  categoryId: number;
  organizationId: number;
}

export interface ActivityFilters {
  search: string;
  categoryId: number | null;
}

export const STATUS_LABEL: Record<ActivityStatus, string> = {
  OPEN: "เปิดรับสมัคร",
  FULL: "เต็มแล้ว",
  CLOSED: "ปิดรับ",
};
