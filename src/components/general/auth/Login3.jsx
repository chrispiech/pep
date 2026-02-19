import { getAuth, GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { app } from "../../../firebaseApp";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../../../contexts/AuthContext";

export const Login = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  if (loading) return <p>Loading...</p>;

  if (user) {
    navigate("/landing");
    return null;
  }

  return (
    <div className="login-wrapper">
      <h1>Welcome to PEP!</h1>
      <p>Please sign in to continue</p>

      <GoogleLoginButton />

    </div>
  );
};


const GoogleLoginButton = () => {
  const handleLogin = async () => {
    const auth = getAuth(app);
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
  };

  return (
    <button onClick={handleLogin}>
      Sign in with Google
    </button>
  );
};