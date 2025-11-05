import { useAuthHook } from "@hooks/redux/AuthHook";
import { Navigate, Outlet } from "react-router-dom";

export default function RequireAuth() {
    const { isAuth } = useAuthHook();

    return (
        isAuth ? <Outlet /> : <Navigate to="login" replace />
    );
}
