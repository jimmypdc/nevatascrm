"use client";

import { useSession } from "next-auth/react";
import { UserRole } from "@prisma/client";
import { ReactNode } from "react";

interface RoleGuardProps {
  children: ReactNode;
  allowedRoles: UserRole[];
  fallback?: ReactNode;
}

export function RoleGuard({ children, allowedRoles, fallback }: RoleGuardProps) {
  const { data: session, status } = useSession();
  
  if (status === "loading") {
    return <div>Loading...</div>;
  }
  
  if (!session) {
    return fallback || <div>Access denied: Authentication required</div>;
  }
  
  const userRole = (session.user as any)?.role as UserRole;
  
  if (!allowedRoles.includes(userRole)) {
    return fallback || <div>Access denied: Insufficient permissions</div>;
  }
  
  return <>{children}</>;
}

interface AdminOnlyProps {
  children: ReactNode;
  fallback?: ReactNode;
}

export function AdminOnly({ children, fallback }: AdminOnlyProps) {
  return (
    <RoleGuard allowedRoles={[UserRole.ADMIN]} fallback={fallback}>
      {children}
    </RoleGuard>
  );
}

interface AgentPlusProps {
  children: ReactNode;
  fallback?: ReactNode;
}

export function AgentPlus({ children, fallback }: AgentPlusProps) {
  return (
    <RoleGuard allowedRoles={[UserRole.ADMIN, UserRole.AGENT]} fallback={fallback}>
      {children}
    </RoleGuard>
  );
}

// Hook to check user permissions
export function usePermissions() {
  const { data: session } = useSession();
  
  const userRole = (session?.user as any)?.role as UserRole;
  
  return {
    isAdmin: userRole === UserRole.ADMIN,
    isAgent: userRole === UserRole.AGENT,
    isViewer: userRole === UserRole.VIEWER,
    canCreate: userRole === UserRole.ADMIN || userRole === UserRole.AGENT,
    canEdit: userRole === UserRole.ADMIN || userRole === UserRole.AGENT,
    canDelete: userRole === UserRole.ADMIN,
    canViewSettings: userRole === UserRole.ADMIN,
    role: userRole,
  };
}