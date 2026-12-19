// RentFlow auth types
// Kaam: login/register API se aane wale user data ki shape batana

// User ke roles — backend wale roles se match karte hain
export type UserRole =
  | "super_admin"
  | "business_owner"
  | "branch_manager"
  | "rental_agent"
  | "accountant"
  | "fleet_manager"
  | "customer";

// Login ke baad frontend ko milne wali user information
export type AuthUser = {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  businessId?: string | null;
  branchId?: string | null;
};

// Auth API ka common response format
export type AuthResponse = {
  success: boolean;
  message?: string;
  data?: AuthUser;
};