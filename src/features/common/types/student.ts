export interface IStudent {
  id: string;
  name: string;
  email: string;
  bio?: string;
  avatar?: string;
  isBlocked?: boolean;
  createdAt?: string;
}
