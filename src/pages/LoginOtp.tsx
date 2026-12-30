import { Navigate } from 'react-router-dom';
/** OTP authentication has been removed. All portal users sign in with email and password. */
export default function LoginOtp() { return <Navigate to="/" replace />; }
