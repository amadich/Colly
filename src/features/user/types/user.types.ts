export interface User {
  id: string;
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  age: number;
  gender: string;
  role: string;
  avatar?: string;
  bio?: string;
  location?: string;
  createdAt?: string;
  showEmail?: boolean;
  showAgeGender?: boolean;
  showRole?: boolean;
  showBio?: boolean;
  showLocation?: boolean;
}
