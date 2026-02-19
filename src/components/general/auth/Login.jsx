import { useEffect, useRef } from "react";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import * as firebaseui from "firebaseui";
import { app } from "../../../firebaseApp";

export const Login = () => {
  const containerRef = useRef(null);

  useEffect(() => {
    const auth = getAuth(app);

    // ✅ get existing instance or create a new one
    const ui =
      firebaseui.auth.AuthUI.getInstance() || new firebaseui.auth.AuthUI(auth);

    ui.start(containerRef.current, {
      signInOptions: [GoogleAuthProvider.PROVIDER_ID],
      signInFlow: "popup",
      callbacks: {
        signInSuccessWithAuthResult: () => {
          // navigate programmatically after auth finishes
          window.history.pushState({}, "", "/landing"); 
          return false; // prevent default full-page redirect
        },
      }
    });

    return () => {
      ui.reset(); // reset UI but don't delete the singleton
    };
  }, []);

  return <div ref={containerRef} />;
};
