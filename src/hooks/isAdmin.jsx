import { getAuth } from "firebase/auth";
import { useEffect, useState } from "react";

export const useIsAdmin = () => {
  const [isAdmin, setIsAdmin] = useState(false);
  const auth = getAuth();

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    user.getIdTokenResult(true).then((tokenResult) => {
      setIsAdmin(!!tokenResult.claims.admin);
    });
  }, [auth.currentUser]);

  return isAdmin;
};
