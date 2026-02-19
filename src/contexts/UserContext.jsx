import { createContext, useContext, useEffect, useState } from "react";

import { auth } from "../firebaseApp";
import { useAuthState } from "react-firebase-hooks/auth";


const defaultData = {
  userMetaData: undefined
};

export const UserContext = createContext(defaultData);

export const UserProvider = ({ children }) => {
  const [user, loading, error] = useAuthState(auth);
  const [userMeta, setUserMeta] = useState({});

  useEffect(() => {
    if (!user) return;
  }, [user]);

  return (
    <UserContext.Provider value={{ user, loading, userMeta }}>
      {children}
    </UserContext.Provider>
  );
};

// Hook to consume user context
export const useUser = () => {
  const { user, loading } = useContext(UserContext);
  return { user, loading };
};
export const useUserMeta = () => useContext(UserContext).userMeta;

// what to try doing (what the old code used to do, should give you a user.uid thing)
// export const useUser = () => {
//   const auth = getAuth();
//   const [user] = useAuthState(auth);
//   return user
// };