"use client";

import { SignUp } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useUser } from "@clerk/nextjs";
import { motion } from "framer-motion";

export default function Page() {
  const router = useRouter();
  const { isSignedIn, isLoaded } = useUser();

  // Redirect if already signed in
  useEffect(() => {
    if (isLoaded && isSignedIn) {
      router.push("/");
    }
  }, [isLoaded, isSignedIn, router]);

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">Loading...</h2>
        </div>
      </div>
    );
  }

  if (isSignedIn) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-slate-100 to-indigo-50">
      {/* Header */}
      <header className="">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <h1 className="text-2xl font-extrabold text-indigo-800 font-style: italic">Quizionary</h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex items-center justify-center min-h-[calc(100vh-80px)]">
        <div className="w-full max-w-6xl px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-12">
          
          {/* Left Text Section */}
          <div className="md:w-1/2 text-center md:text-left">
            <motion.h2
              className="text-5xl md:text-6xl font-style: italic font-bold text-indigo-900 mb-6"
              initial={{ opacity: 0, y: -30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1 }}
            >
              Welcome to AI Quiz App
            </motion.h2>
            <p className="text-lg text-gray-700 font-style: italic">
              Create your account to start generating intelligent, AI-powered quizzes that challenge and engage your mind.
            </p>
          </div>

          {/* Right SignUp Box */}
          <div className="">
            <SignUp
              appearance={{
                elements: {
                  formButtonPrimary: "bg-indigo-600 hover:bg-indigo-700 text-white font-semibold",
                  card: "shadow-none",
                  headerTitle: "hidden",
                  headerSubtitle: "hidden",
                  footerActionLink: "text-indigo-600 hover:text-indigo-800 font-medium",
                },
              }}
              redirectUrl="/"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
