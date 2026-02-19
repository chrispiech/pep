import { useEffect, useRef } from "react";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import * as firebaseui from "firebaseui";
import { app } from "../../../firebaseApp";



import styled from "styled-components"
import { SignInButton } from './SignInButton';
import { useContext } from "react";
import { LoginContext, LoginScreen, LoginProvider } from "./LoginContext";


export const Login = () => {
    const btnVariant = 'outline-primary';

    const provider = new GoogleAuthProvider();
    //const {setLoginState} = useContext(LoginContext)

    const handleGoogleSignin = () => {
    signInWithRedirect(auth, provider)
    getRedirectResult(auth)
        .catch((error) => {
        Swal.fire({
            icon: "error",
            title: "Oops...",
            text: error.message,
        });
        });
    }

    return (
    
    <LoginWrapper className="d-flex flex-column align-items-center">
        <h1>Welcome to PEP!</h1>
        <LoginProvider>
        <LoginBodyOuter>

        <div className="d-flex flex-column justify-content-center align-content-center">
            <LoginCore />
          {/* <SignInButton
            className=""
            variant={btnVariant}
            onClick={handleGoogleSignin}>
            Continue with Google
          </SignInButton> */}
        </div>
        

        </LoginBodyOuter>
        </LoginProvider>
    </LoginWrapper>
    
    
    )
}



const LoginCore = () => {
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





const LoginWrapper = styled.div`
  width: 100%;
  max-width: 300px;
  margin-bottom: 40px;
`

const OuterWrapper = styled.div`
  display: flex;
  justify-content: center;
  height: 100vh
`

const LoginBodyOuter = styled.div`
`

