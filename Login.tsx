import { useState, FormEvent, ChangeEvent } from "react";
import { useNavigate, Link } from "react-router-dom";


// 👇 Tạm thời comment dòng này để test xem có phải lỗi do đường dẫn không
// import "./giaodien/login.css";


const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";


interface LoginResponse {
  error?: string;
  user?: {
    id: number;
    username: string;
    role: string;
    [key: string]: any;
  };
}


export default function Login() {
  const [username, setUsername] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const navigate = useNavigate();


  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);


    try {
      // Gọi API Login
      const res = await fetch(`/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });


      // Parse JSON an toàn
      const data: LoginResponse = await res.json().catch(() => ({}));


      if (!res.ok) {
        const message = data.error || "Sai tài khoản hoặc mật khẩu!";
        setError(message);
        return;
      }


      const userData = data.user;

      // Kiểm tra dữ liệu user có ID không
      if (!userData || !userData.id) {
        setError("Lỗi hệ thống: User data thiếu ID.");
        console.error("Backend response missing ID:", data);
        return;
      }


      // Lưu vào localStorage
      localStorage.setItem("user", JSON.stringify(userData));
      alert("Đăng nhập thành công!");


      // Điều hướng
      if (userData.role === "admin") {
        navigate("/admin", { replace: true });
      } else {
        navigate("/shop", { replace: true });
      }


    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setError("Lỗi kết nối: " + message);
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };


  return (
    <div className="login-container" style={{ padding: '50px', maxWidth: '400px', margin: '0 auto' }}>
      <div className="login-wrapper">
        <div className="login-header" style={{ textAlign: 'center', marginBottom: '20px' }}>
          <Link to="/" className="logo" style={{ textDecoration: 'none', fontSize: '24px', fontWeight: 'bold' }}>
            🛒 Snack World
          </Link>
          <h1>Đăng Nhập</h1>
        </div>


        <form onSubmit={handleSubmit} className="login-form">
          {error && (
            <div style={{ background: '#ffebee', color: '#c62828', padding: '10px', marginBottom: '15px', borderRadius: '4px' }}>
              ⚠️ {error}
            </div>
          )}


          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px' }}>Tên đăng nhập</label>
            <input
              type="text"
              value={username}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setUsername(e.target.value)}
              placeholder="Nhập username"
              required
              disabled={isLoading}
              style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
            />
          </div>


          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px' }}>Mật khẩu</label>
            <input
              type="password"
              value={password}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
              placeholder="Nhập mật khẩu"
              required
              disabled={isLoading}
              style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
            />
          </div>


          <button
            type="submit"
            disabled={isLoading}
            style={{
              width: '100%',
              padding: '10px',
              background: '#2196f3',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              opacity: isLoading ? 0.7 : 1
            }}
          >
            {isLoading ? 'Đang xử lý...' : 'Đăng Nhập'}
          </button>


          <div style={{ textAlign: 'center', marginTop: '15px' }}>
            Chưa có tài khoản? <Link to="/register">Đăng ký ngay</Link>
          </div>
        </form>
      </div>
    </div>
  );
}



