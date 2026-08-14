import { UserRole } from './role.model';

export interface User {
  id: string;
  name: string;
  role: UserRole;
  title: string;
  department: string;
  avatarInitials: string;
}
