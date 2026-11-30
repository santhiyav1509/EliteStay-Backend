export interface UserProfile {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  dateOfBirth: string | null;
  location: string | null;
  profileImage: string | null;
  memberSince: string;
}

export interface Activity {
  id: number;
  text: string;
  type: string;
  createdAt: string;
}