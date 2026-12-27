export type Treatment = { id: string; slug: string; name: string; description: string };
export type Dentist = { id: string; name: string; specialty: string; photo_url: string | null };
export type Review = { id: string; author_name: string; rating: number; comment: string };
