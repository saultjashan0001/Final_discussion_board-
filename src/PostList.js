import React from "react";

function PostList({ posts, deletePost, currentUser }) {
  return (
    <div className="post-list">
      {posts.length === 0 ? <p>No posts yet.</p> : null}
      {posts.map((post) => (
        <div key={post.id} className="post">
          <p>
            <strong>{post.author}</strong>: {post.text}
          </p>
          {post.image && (
            <img src={post.image} alt="Post" className="post-img" />
          )}
          {post.author === currentUser && (
            <button
              className="delete-post-btn"
              onClick={() => deletePost(post.id)}
            >
              <i className="bi bi-trash"></i>
            </button>
          )}
        </div>
      ))}
    </div>
  );
}

export default PostList;
