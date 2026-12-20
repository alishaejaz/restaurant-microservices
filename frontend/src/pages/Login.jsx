import { Link, useLocation } from "react-router-dom";
import AuthForm from "../components/AuthForm";
import { useAuth } from "../context/AuthContext";

const fields = [
  { name: "email", label: "Email", type: "email", required: true, autoComplete: "email" },
  { name: "password", label: "Password", type: "password", required: true, autoComplete: "current-password" },
];

export default function Login() {
  const { login } = useAuth();
  const { state } = useLocation();
  return (
    <AuthForm title="Log in to order" button="Log in" fields={fields} onSubmit={login}>
      New here? <Link to="/register" state={state}>Create an account</Link>
    </AuthForm>
  );
}
