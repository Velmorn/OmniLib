import { Navigate } from "react-router";
import { useAuthentication } from "@/features/account/context/AuthenticationContextProvider.jsx";

function CurrentProfileRedirect() {
    const { user } = useAuthentication();
    return <Navigate to={user?.username ? `/user/${user.username}` : "/library/movies"} replace />;
}

export default CurrentProfileRedirect;
