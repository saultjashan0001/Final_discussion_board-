import React, { useState } from "react";

function DiscussionForm({ addDiscussion }) {
  const [title, setTitle] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    addDiscussion(title);
    setTitle("");
  };

  return (
    <form className="discussion-form" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Start a new discussion..."
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <button type="submit">Create</button>
    </form>
  );
}

export default DiscussionForm;
