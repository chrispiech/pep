import './App.css'
import { Navigate, Routes, Route } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { useUser, useUserMeta } from "./contexts/UserContext";
import { Login } from "./components/general/auth/Login3"

import { app } from "./firebaseApp";
import { getAuth, signOut } from "firebase/auth";

import { useIsAdmin } from "./hooks/isAdmin";

import { ExamPrepTeacherSplash } from "./teacherView/ExamPrepTeacherSplash"
import { ExamPrepTeacherPage } from "./teacherView/ExamPrepTeacherPage"

import PersonalizedExamPrep from "./signup/PersonalizedExamPrep"

import { PepTeacherProvider } from "./teacherView/ExamPrepTeacherContext";

import { MidtermPrepStudentView } from "./studentView/MidtermPrepStudentView"


if (typeof globalThis.crypto === "undefined") {
  globalThis.crypto = {
    getRandomValues: (arr) => randomFillSync(arr),
  };
}

export default function App() {
  const { user, loading } = useUser();
  const isAdmin = useIsAdmin();
  console.log(isAdmin);
  console.log(user?.uid);
  console.log(user?.role);

  const qtrId = "win25";

  if (loading) {
    // Wait until auth finishes initializing
    return <div>Loading...</div>;
  }

  return (
    
    <Routes>
      <Route
        path="/"
        element={user ? <Navigate to="/win25/midterm" /> : <Login />}
      />
      <Route
        path="/win25/midterm"
        element={user ? <LandingPage /> : <Navigate to="/" />}
      />
      {/* <Route
        path="/signups"
        element={user ? (
                  isAdmin ? <ExamPrepTeacherSplash /> : <PersonalizedExamPrep />
                  ) : (<Navigate to="/" />)
        }
      /> */}
      <Route
        path="/:qtrId/:examId/signups"
        element={user ? <PersonalizedExamPrep /> : <Navigate to="/" />}
      />
      <Route
        path="/:qtrId/:examId/tasplash"
        element={user ? <PepTeacherProvider><ExamPrepTeacherSplash /></PepTeacherProvider> : <Navigate to="/" />}
      />

      <Route
        path="/:qtrId/:examId/ta/:studentId"
        element={user ? <PepTeacherProvider><ExamPrepTeacherPage /></PepTeacherProvider> : <Navigate to="/" />}
      />

      <Route
        path="/:qtrId/:examId/guide/:studentId"
        element={user ? <MidtermPrepStudentView /> : <Navigate to="/" />}
      />
      
    </Routes>

  );
}



export const LandingPage = () => {
  const { user, loading } = useUser();
  console.log(user);
  const meta = useUserMeta();
  if (loading) return <div>Loading...</div>;
  if (!user) return <div>Not logged in</div>;

  const navigate = useNavigate();

  const qtrId = "win25";
  const examId = "midterm";

  return (
    <div>
      <h1>Welcome, {user?.displayName}</h1>
      <p>Your ID: {user?.uid}</p>
      <p>{qtrId}</p>
      <p>{examId}</p>

      <button onClick={() => navigate(`/${qtrId}/${examId}/signups`)}>
        Student Sign-up View
      </button>

      <button onClick={() => navigate(`/${qtrId}/${examId}/tasplash`)}>
        TA Sign-up View
      </button>

      <button
        onClick={() => signOut(getAuth(app))}
      >Sign Out</button>

    </div>
  );
};