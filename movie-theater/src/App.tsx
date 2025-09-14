import AppRouter from "@/app/routes/AppRouter";
import { AvatarProvider } from "@/contexts/AvatarContext";
import { GoogleAuthProvider } from "@/components/GoogleAuthProvider";
import React from "react";
import { BrowserRouter } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <GoogleAuthProvider>
        <AvatarProvider>
          <div className="w-full min-h-screen">
            <AppRouter />
            <ToastContainer
              position="top-right"
              autoClose={4000}
              hideProgressBar={false}
              newestOnTop={false}
              closeOnClick
              rtl={false}
              pauseOnFocusLoss
              draggable
              pauseOnHover
              theme="colored"
              className="custom-toast-container"
              style={{ zIndex: 9999 }}
            />
          </div>
        </AvatarProvider>
      </GoogleAuthProvider>
    </BrowserRouter>
  );
};

export default App;
