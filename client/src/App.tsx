import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from './store';
import { setUser } from './store/slices/authSlice';
import { supabase } from './lib/supabase';

// Mock components for screens (as requested not to build actual screens yet)
const WelcomeScreen = () => <div>Welcome</div>;
const LoginScreen = () => <div>Login</div>;
const SignupScreen = () => <div>Signup</div>;
const ForgotPasswordScreen = () => <div>Forgot Password</div>;
const ProfileSetupScreen = () => <div>Profile Setup</div>;
const MainTabs = () => <div>Main Tabs (Home)</div>;
const UserProfileScreen = () => <div>User Profile</div>;
const ChatScreen = () => <div>Chat</div>;

const ProtectedRoute = ({ children, requireProfile = true }: { children: React.ReactNode, requireProfile?: boolean }) => {
  const { isAuthenticated, currentUser } = useSelector((state: RootState) => state.auth);

  if (!isAuthenticated) return <Navigate to="/login" />;

  if (requireProfile && currentUser && !currentUser.profile_complete) {
    return <Navigate to="/setup" />;
  }

  return <>{children}</>;
};

function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    const fetchUserProfile = async (userId: string) => {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (!error && data) {
        return data;
      }
      return null;
    };

    // Check session on mount
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (session) {
        const profile = await fetchUserProfile(session.user.id);
        dispatch(setUser({ ...session.user, ...profile }));
      }
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session) {
        const profile = await fetchUserProfile(session.user.id);
        dispatch(setUser({ ...session.user, ...profile }));
      } else {
        dispatch(setUser(null));
      }
    });

    return () => subscription.unsubscribe();
  }, [dispatch]);

  useEffect(() => {
    // Update last_active
    const updateLastActive = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase.from('users').update({ last_active: new Date().toISOString() }).eq('user_id', user.id);
      }
    };

    updateLastActive();
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<WelcomeScreen />} />
        <Route path="/login" element={<LoginScreen />} />
        <Route path="/signup" element={<SignupScreen />} />
        <Route path="/forgot-password" element={<ForgotPasswordScreen />} />

        <Route path="/setup" element={
          <ProtectedRoute requireProfile={false}>
            <ProfileSetupScreen />
          </ProtectedRoute>
        } />

        <Route path="/home" element={
          <ProtectedRoute>
            <MainTabs />
          </ProtectedRoute>
        } />

        <Route path="/profile/:username" element={
          <ProtectedRoute>
            <UserProfileScreen />
          </ProtectedRoute>
        } />

        <Route path="/chat/:conversationId" element={
          <ProtectedRoute>
            <ChatScreen />
          </ProtectedRoute>
        } />

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
