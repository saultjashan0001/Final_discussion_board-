import React, { useState } from "react";

function DiscussionList({
  discussions,
  selectDiscussion,
  deleteDiscussion,
  currentUser,
  toggleLike,
  toggleDislike,
  addComment,
}) {
  const [commentInputs, setCommentInputs] = useState({});

  const handleCommentChange = (id, value) => {
    setCommentInputs((prev) => ({ ...prev, [id]: value }));
  };

  const handleCommentSubmit = (id) => {
    if (commentInputs[id]?.trim()) {
      addComment(id, commentInputs[id].trim());
      setCommentInputs((prev) => ({ ...prev, [id]: "" }));
    }
  };

  return (
    <div className="discussion-list">
      {discussions.length === 0 ? (
        <p>No discussions yet.</p>
      ) : (
        discussions.map((d) => (
          <div key={d.id} className="discussion">
            <h4 onClick={() => selectDiscussion(d)}>{d.title}</h4>
            <p>
              <small>Started by: {d.createdBy}</small>
            </p>

            {/* Actions */}
            <div className="discussion-actions">
              <button
                className="btn btn-sm btn-like"
                onClick={() => toggleLike(d.id)}
              >
                👍 {d.likes.length}
              </button>
              <button
                className="btn btn-sm btn-dislike"
                onClick={() => toggleDislike(d.id)}
              >
                👎 {d.dislikes.length}
              </button>

              {d.createdBy === currentUser && (
                <button
                  className="delete-post-btn"
                  onClick={() => deleteDiscussion(d.id)}
                >
                  <i className="bi bi-trash"></i>
                </button>
              )}
            </div>

            {d.likes.length > 0 && (
              <div className="liked-by">
                <small>Liked by: {d.likes.join(", ")}</small>
              </div>
            )}

            {/* Comments */}
            <div className="discussion-comments">
              <input
                type="text"
                placeholder="Write a comment..."
                value={commentInputs[d.id] || ""}
                onChange={(e) => handleCommentChange(d.id, e.target.value)}
              />
              <button
                className="btn btn-sm btn-secondary"
                onClick={() => handleCommentSubmit(d.id)}
              >
                Comment
              </button>
              {d.comments.length > 0 && (
                <ul>
                  {d.comments.map((c, idx) => (
                    <li key={idx}>
                      <strong>{c.user}</strong>: {c.text}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
}

export default DiscussionList;
