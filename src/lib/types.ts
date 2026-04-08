/** JANASAROKAR v6 — Database Types */

export interface MP {
  id: number;
  slug: string;
  name_en: string;
  name_np: string;
  party: string;
  constituency: string;
  province: string;
  votes: number;
  margin: number;
  age: number;
  gender: string;
  type: 'FPTP' | 'PR';
  ethnic_group: string;
  photo_url: string;
  bio: string;
  is_key: boolean;
  is_pending: boolean;
  promises: string[];
  created_at: string;
  updated_at: string;
}

export interface ConstitutionPart {
  id: number;
  part_number: string;
  title_en: string;
  title_np: string;
  article_range: string;
  page: number;
  intro: string;
  created_at: string;
}

export interface ConstitutionArticle {
  id: number;
  part_id: number;
  article_number: string;
  slug: string;
  title_en: string;
  title_np: string;
  original_text: string;
  layman_explanation: string;
  nepali_explanation: string;
  good_aspect: string;
  bad_aspect: string;
  created_at: string;
}

export interface Promise {
  id: number;
  slug: string;
  category: string;
  icon: string;
  title_en: string;
  title_np: string;
  status: 'pending' | 'progress' | 'done' | 'failed';
  progress: number;
  created_at: string;
  updated_at: string;
}

/** Party color mapping — NON-NEGOTIABLE: RSP is BLUE */
export const PARTY_COLORS: Record<string, string> = {
  RSP: '#1D4ED8',
  NC: '#15803D',
  UML: '#DC2626',
  NCP: '#7F1D1D',
  RPP: '#C2410C',
  SSP: '#6D28D9',
  JSP: '#D97706',
  UNP: '#065F46',
  Others: '#475569',
  Independent: '#475569',
};

export const PARTY_NAMES: Record<string, string> = {
  RSP: 'Rastriya Swatantra Party',
  NC: 'Nepali Congress',
  UML: 'CPN (UML)',
  NCP: 'CPN (Maoist Centre)',
  RPP: 'Rastriya Prajatantra Party',
  SSP: 'Shram Sanskriti Party',
  JSP: 'Janata Samajwadi Party',
  UNP: 'United Nepal Party',
  Others: 'Others',
  Independent: 'Independent',
};

export const PROVINCES = [
  'Koshi', 'Madhesh', 'Bagmati', 'Gandaki', 'Lumbini', 'Karnali', 'Sudurpashchim'
] as const;

export type Province = typeof PROVINCES[number];
