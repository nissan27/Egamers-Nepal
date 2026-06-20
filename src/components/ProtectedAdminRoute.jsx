import { Navigate } from "react-router-dom"

function ProtectedAdminRoute({ auth, children }) {
  if (!auth?.user) {
    return <Navigate to="/login" replace />
  }

  if (auth.user.role !== "ADMIN") {
    return <Navigate to="/" replace />
  }

  return children
}

export default ProtectedAdminRoute