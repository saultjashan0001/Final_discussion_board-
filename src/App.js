import React, { useState, useEffect } from "react";
import DiscussionForm from "./DiscussionForm";
import DiscussionList from "./DiscussionList";
import PostForm from "./PostForm";
import PostList from "./PostList";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "./App.css";

function App() {
  const [user, setUser] = useState(null);
  const [usernameInput, setUsernameInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [emailInput, setEmailInput] = useState("");
  const [phoneInput, setPhoneInput] = useState("");
  const [isSignup, setIsSignup] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const [discussions, setDiscussions] = useState([]);
  const [selectedDiscussion, setSelectedDiscussion] = useState(null);

  // Load saved state
  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    const savedDiscussions = localStorage.getItem("discussions");
    if (savedUser) setUser(savedUser);
    if (savedDiscussions) setDiscussions(JSON.parse(savedDiscussions));
  }, []);

  useEffect(() => {
    localStorage.setItem("discussions", JSON.stringify(discussions));
  }, [discussions]);

  useEffect(() => {
    if (user) localStorage.setItem("user", user);
  }, [user]);

  // === Password Strength ===
  const getPasswordStrength = (password) => {
    if (password.length < 6) return { text: "❌ Weak", cls: "weak" };
    if (
      /[A-Z]/.test(password) &&
      /[a-z]/.test(password) &&
      /[0-9]/.test(password)
    ) {
      return { text: "✅ Strong", cls: "strong" };
    }
    return { text: "⚠️ Average", cls: "average" };
  };

  // === Auth Logic ===
  const handleLoginSignup = () => {
    setSubmitted(true);
    const username = usernameInput.trim();
    const users = JSON.parse(localStorage.getItem("users") || "{}");
    let newErrors = {};

    if (isSignup) {
      if (!username) newErrors.username = "This field is required";
      if (!passwordInput) newErrors.password = "This field is required";
      if (!emailInput) newErrors.email = "This field is required";
      if (!phoneInput) newErrors.phone = "This field is required";
      else if (!/^[0-9]{10}$/.test(phoneInput))
        newErrors.phone = "Phone must be exactly 10 digits";

      if (
        passwordInput &&
        (!/[A-Z]/.test(passwordInput) ||
          !/[a-z]/.test(passwordInput) ||
          !/[0-9]/.test(passwordInput))
      ) {
        newErrors.password =
          "Password must contain uppercase, lowercase, and a number";
      }

      if (users[username]) newErrors.username = "Username already exists";

      setErrors(newErrors);
      if (Object.keys(newErrors).length > 0) return;

      users[username] = {
        password: passwordInput,
        email: emailInput,
        phone: phoneInput,
      };
      localStorage.setItem("users", JSON.stringify(users));
      alert("Signup successful. Please log in.");
      setIsSignup(false);
      setUsernameInput("");
      setPasswordInput("");
      setEmailInput("");
      setPhoneInput("");
      setErrors({});
      setSubmitted(false);
      return;
    }

    if (!username || !passwordInput) {
      setErrors({
        username: !username ? "This field is required" : "",
        password: !passwordInput ? "This field is required" : "",
      });
      return;
    }

    if (!users[username] || users[username].password !== passwordInput) {
      alert("Invalid credentials.");
      return;
    }

    setUser(username);
    setUsernameInput("");
    setPasswordInput("");
    setSubmitted(false);
  };

  const handleLogout = () => {
    if (window.confirm("Logout?")) {
      setUser(null);
      localStorage.removeItem("user");
    }
  };

  // === Discussions ===
  const addDiscussion = (title) => {
    const newDiscussion = {
      id: Date.now(),
      title,
      posts: [],
      createdBy: user,
      likes: [],
      dislikes: [],
      comments: [],
    };
    setDiscussions((prev) => [...prev, newDiscussion]);
  };

  const deleteDiscussion = (id) => {
    if (!window.confirm("Delete this discussion?")) return;
    setDiscussions((prev) => prev.filter((d) => d.id !== id));
    setSelectedDiscussion(null);
  };

  const toggleLike = (id) => {
    setDiscussions((prev) =>
      prev.map((d) => {
        if (d.id !== id) return d;
        let likes = [...d.likes];
        let dislikes = [...d.dislikes];
        if (likes.includes(user)) {
          likes = likes.filter((u) => u !== user);
        } else {
          likes.push(user);
          dislikes = dislikes.filter((u) => u !== user);
        }
        return { ...d, likes, dislikes };
      })
    );
  };

  const toggleDislike = (id) => {
    setDiscussions((prev) =>
      prev.map((d) => {
        if (d.id !== id) return d;
        let dislikes = [...d.dislikes];
        let likes = [...d.likes];
        if (dislikes.includes(user)) {
          dislikes = dislikes.filter((u) => u !== user);
        } else {
          dislikes.push(user);
          likes = likes.filter((u) => u !== user);
        }
        return { ...d, likes, dislikes };
      })
    );
  };

  const addComment = (id, comment) => {
    setDiscussions((prev) =>
      prev.map((d) => {
        if (d.id !== id) return d;
        return { ...d, comments: [...d.comments, { user, text: comment }] };
      })
    );
  };

  const addPost = (discussionId, text, image = null) => {
    setDiscussions((prev) =>
      prev.map((d) => {
        if (d.id !== discussionId) return d;
        const newPost = {
          id: Date.now(),
          author: user,
          text,
          image,
          likes: [] // ✅ track likes per post
        };
        return { ...d, posts: [...d.posts, newPost] };
      })
    );
  };

  const deletePost = (discussionId, postId) => {
    setDiscussions((prev) =>
      prev.map((d) => {
        if (d.id !== discussionId) return d;
        return { ...d, posts: d.posts.filter((p) => p.id !== postId) };
      })
    );
  };

  // ✅ New: toggle like for posts
  const togglePostLike = (discussionId, postId) => {
    setDiscussions((prev) =>
      prev.map((d) => {
        if (d.id !== discussionId) return d;
        return {
          ...d,
          posts: d.posts.map((p) => {
            if (p.id !== postId) return p;
            let likes = [...p.likes];
            if (likes.includes(user)) {
              likes = likes.filter((u) => u !== user);
            } else {
              likes.push(user);
            }
            return { ...p, likes };
          }),
        };
      })
    );
  };

  // === Auth Screen ===
  if (!user) {
    const strength = passwordInput ? getPasswordStrength(passwordInput) : null;
    return (
      <div
        className="auth-screen"
        style={{
          backgroundImage: `url(${process.env.PUBLIC_URL}/images/background.jpg)`,
        }}
      >
        <div className="login-card">
          <h1 className="welcome-text">Welcome Back</h1>
          <h2>{isSignup ? "Sign Up" : "Sign In"}</h2>

          {/* Username */}
          <input
            className={`form-control ${submitted && errors.username ? "border-danger" : ""}`}
            placeholder="Username"
            value={usernameInput}
            onChange={(e) => setUsernameInput(e.target.value)}
          />
          {submitted && errors.username && (
            <div className="error-text">{errors.username}</div>
          )}

          {/* Password */}
          <input
            type="password"
            className={`form-control ${submitted && errors.password ? "border-danger" : ""}`}
            placeholder="Password"
            value={passwordInput}
            onChange={(e) => setPasswordInput(e.target.value)}
          />
          {submitted && errors.password && (
            <div className="error-text">{errors.password}</div>
          )}
          {isSignup && strength && (
            <div className={`password-strength ${strength.cls}`}>
              {strength.text}
            </div>
          )}

          {isSignup && (
            <>
              {/* Email */}
              <input
                type="email"
                className={`form-control ${submitted && errors.email ? "border-danger" : ""}`}
                placeholder="Email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
              />
              {submitted && errors.email && (
                <div className="error-text">{errors.email}</div>
              )}

              {/* Phone */}
              <input
                type="text"
                className={`form-control ${submitted && errors.phone ? "border-danger" : ""}`}
                placeholder="Phone (10 digits)"
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
              />
              {submitted && errors.phone && (
                <div className="error-text">{errors.phone}</div>
              )}
            </>
          )}

          <button className="login-btn" onClick={handleLoginSignup}>
            {isSignup ? "Sign Up" : "Sign In"}
          </button>

          <div className="auth-inline-text">
            {!isSignup && (
              <>
                <span
                  className="link-text"
                  onClick={() => alert("Forgot Password feature coming soon!")}
                >
                  Forgot Password?
                </span>
                {" | "}
                <span>
                  Don’t have an account?{" "}
                  <span
                    className="link-text"
                    onClick={() => setIsSignup(true)}
                  >
                    Sign Up
                  </span>
                </span>
              </>
            )}
            {isSignup && (
              <span>
                Already have an account?{" "}
                <span
                  className="link-text"
                  onClick={() => setIsSignup(false)}
                >
                  Login
                </span>
              </span>
            )}
          </div>
        </div>
      </div>
    );
  }

  // === Main Discussion Board ===
  return (
    <div className="App container my-4">
      <h1 className="welcome-title">👋 Welcome, {user}!</h1>
      <div className="top-bar">
        <div className="user-info">
          Logged in as <strong>{user}</strong>
        </div>
        <button className="logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </div>

      {!selectedDiscussion ? (
        <>
          <h2>Discussion Board</h2>
          <DiscussionForm addDiscussion={addDiscussion} />
          <DiscussionList
            discussions={discussions}
            selectDiscussion={setSelectedDiscussion}
            deleteDiscussion={deleteDiscussion}
            currentUser={user}
            toggleLike={toggleLike}
            toggleDislike={toggleDislike}
            addComment={addComment}
          />
        </>
      ) : (
        <div>
          <h2>{selectedDiscussion.title}</h2>
          <button
            className="back-button btn btn-sm mb-2"
            onClick={() => setSelectedDiscussion(null)}
          >
            ← Back
          </button>

          {/* Posts inside discussion */}
          <PostList
            posts={selectedDiscussion.posts}
            deletePost={(postId) => deletePost(selectedDiscussion.id, postId)}
            currentUser={user}
            togglePostLike={(postId) =>
              togglePostLike(selectedDiscussion.id, postId)
            }
          />
          <PostForm
            addPost={(text, image) =>
              addPost(selectedDiscussion.id, text, image)
            }
          />
        </div>
      )}
    </div>
  );
}

export default App;
