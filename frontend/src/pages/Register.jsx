import { Link, useLocation } from "react-router-dom";
import AuthForm from "../components/AuthForm";
import { useAuth } from "../context/AuthContext";

const fields = [
  { name: "name", label: "Full name", required: true, autoComplete: "name" },
  { name: "email", label: "Email", type: "email", required: true, autoComplete: "email" },
  { name: "phone", label: "Phone number", type: "tel", required: true, autoComplete: "tel" },
  { name: "password", label: "Password (6 characters or more)", type: "password", required: true, minLength: 6, autoComplete: "new-password" },
];

export default function Register() {
  const { register } = useAuth();
  const { state } = useLocation();
  return (
    <AuthForm title="Create your account" button="Create account" fields={fields} onSubmit={register}>
      Already have an account? <Link to="/login" state={state}>Log in</Link>
    </AuthForm>
  );
}
