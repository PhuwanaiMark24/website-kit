export type Tag = { id: string; name: string; slug: string };

export type Kit = {
  id: string;
  slug: string;
  title: string;
  description: string;
  meta: string;
  thumbnail_url: string;
  file_path: string;
  download_count: number;
  created_at: string;
  tags: Tag[];
};

export type Stats = {
  total: number;
  today: number;
  visitors_today: number;
  by_tag: { name: string; slug: string; downloads: number; visitors: number }[];
  recent: { title: string; visitor: string; created_at: string }[];
  last7: { day: string; downloads: number }[];
  top_kits: { title: string; slug: string; download_count: number }[];
};