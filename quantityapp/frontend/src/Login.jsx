import { useState } from "react";

import { loginUser } from "./authApi";

function Login({ setIsAuthenticated }) {
  const [email, setEmail] = useState("");

  const [password, setPassword] = useState("");

  const [error, setError] = useState("");

  const handleLogin = async () => {
    try {
      setError("");

      const data = await loginUser({
        email,
        password,
      });

      localStorage.setItem("token", data.token);

      setIsAuthenticated(true);
    } catch (error) {
      setError(error.message);
    }
  };

  return (
    <div>
      <h2>Login</h2>

      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) =>
          setEmail(e.target.value)
        }
      />

      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) =>
          setPassword(e.target.value)
        }
      />

      <button onClick={handleLogin}>
        Login
      </button>

      {error && <p>{error}</p>}
    </div>
  );
}

export default Login;