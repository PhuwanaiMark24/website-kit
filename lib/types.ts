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
