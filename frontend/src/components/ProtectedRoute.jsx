
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";

export default function ProtectedRoute({ children, role }) {
  const { token, user } = useAuth();

  if (!token || !user) {
    return <Navigate to="/" replace />;
  }

  if (role && user.role !== role) {
    const homePath =
      user.role === "doctor"
        ? "/doctor"
        : user.role === "admin"
          ? "/admin"
          : user.role === "patient"
            ? "/my-appointments"
            : "/";
    return <Navigate to={homePath} replace />;
  }

  return children;
}
