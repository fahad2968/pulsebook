"use client";

import { useState } from "react";
import {
  Heart,
  MessageCircle,
  Share2,
  Trash2,
  Edit3,
  Check,
  X,
  Send,
} from "lucide-react";
import { supabase } from "@/lib/supabaseClient";

export default function PostCard({ post, currentUser, onUpdated }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(post.content);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);

  const isOwner = currentUser?.id === post.user_id;
  const likes = post.post_likes || [];
  const comments = post.comments || [];
  const hasLiked = currentUser
    ? likes.some((like) => like.user_id === currentUser.id)
    : false;

  const formattedDate = new Date(post.created_at).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

  const handleToggleLike = async () => {
    if (!currentUser || !supabase || busy) return;
    setBusy(true);
    try {
      if (hasLiked) {
        await supabase
          .from("post_likes")
          .delete()
          .eq("post_id", post.id)
          .eq("user_id", currentUser.id);
      } else {
        await supabase.from("post_likes").insert({
          post_id: post.id,
          user_id: currentUser.id,
        });
      }
      onUpdated();
    } finally {
      setBusy(false);
    }
  };

  const handleSaveEdit = async () => {
    if (!editContent.trim() || !supabase) return;
    setBusy(true);
    try {
      await supabase
        .from("posts")
        .update({
          content: editContent.trim(),
          updated_at: new Date().toISOString(),
        })
        .eq("id", post.id);
      setIsEditing(false);
      onUpdated();
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!supabase || !confirm("Delete this post?")) return;
    setBusy(true);
    try {
      await supabase.from("posts").delete().eq("id", post.id);
      onUpdated();
    } finally {
      setBusy(false);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim() || !currentUser || !supabase) return;
    setBusy(true);
    try {
      await supabase.from("comments").insert({
        post_id: post.id,
        user_id: currentUser.id,
        content: commentText.trim(),
      });
      setCommentText("");
      setShowComments(true);
      onUpdated();
    } finally {
      setBusy(false);
    }
  };

  const handleShare = async () => {
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(
        `${window.location.origin}/?post=${post.id}`
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
    if (supabase) {
      await supabase
        .from("posts")
        .update({ shares_count: (post.shares_count || 0) + 1 })
        .eq("id", post.id);
      onUpdated();
    }
  };

  const authorName = post.profiles?.full_name || "PulseBook User";

  return (
    <article className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-pulse-500 text-white flex items-center justify-center font-semibold">
            {authorName[0].toUpperCase()}
          </div>
          <div>
            <h3 className="font-semibold text-sm text-gray-900">{authorName}</h3>
            <p className="text-xs text-gray-500">{formattedDate}</p>
          </div>
        </div>

        {isOwner && (
          <div className="flex items-center gap-1">
            <button
              onClick={() => setIsEditing(!isEditing)}
              title="Edit post"
              className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-pulse-500 transition"
            >
              <Edit3 className="w-4 h-4" />
            </button>
            <button
              onClick={handleDelete}
              title="Delete post"
              className="p-1.5 rounded-lg text-gray-500 hover:bg-red-50 hover:text-red-600 transition"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="px-4 pb-3">
        {isEditing ? (
          <div className="space-y-2">
            <textarea
              rows={3}
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              className="w-full bg-[#f0f2f5] rounded-lg p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-pulse-500"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => {
                  setIsEditing(false);
                  setEditContent(post.content);
                }}
                className="flex items-center gap-1 px-3 py-1 rounded-md text-xs font-medium bg-gray-100 text-gray-700 hover:bg-gray-200"
              >
                <X className="w-3.5 h-3.5" /> Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                disabled={busy}
                className="flex items-center gap-1 px-3 py-1 rounded-md text-xs font-medium bg-pulse-500 text-white hover:bg-pulse-600"
              >
                <Check className="w-3.5 h-3.5" /> Save
              </button>
            </div>
          </div>
        ) : (
          <p className="text-sm text-gray-800 whitespace-pre-wrap leading-relaxed">
            {post.content}
          </p>
        )}
      </div>

      {/* Media */}
      {post.media_url && (
        <div className="bg-black/5 border-y border-gray-100">
          {post.media_type === "video" ? (
            <video
              src={post.media_url}
              controls
              className="w-full max-h-[460px] object-contain mx-auto"
            />
          ) : (
            <img
              src={post.media_url}
              alt="Post attachment"
              className="w-full max-h-[460px] object-contain mx-auto"
            />
          )}
        </div>
      )}

      {/* Stats */}
      <div className="px-4 py-2 flex items-center justify-between text-xs text-gray-500 border-b border-gray-100">
        <span>{likes.length} {likes.length === 1 ? "like" : "likes"}</span>
        <div className="flex gap-3">
          <span>{comments.length} {comments.length === 1 ? "comment" : "comments"}</span>
          <span>{post.shares_count || 0} shares</span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="px-2 py-1 grid grid-cols-3 gap-1">
        <button
          onClick={handleToggleLike}
          disabled={!currentUser || busy}
          className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-medium transition ${
            hasLiked
              ? "text-red-500 bg-red-50"
              : "text-gray-600 hover:bg-gray-100"
          } disabled:opacity-60`}
        >
          <Heart className={`w-4 h-4 ${hasLiked ? "fill-red-500" : ""}`} />
          <span>Like</span>
        </button>

        <button
          onClick={() => setShowComments(!showComments)}
          className="flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 transition"
        >
          <MessageCircle className="w-4 h-4" />
          <span>Comment</span>
        </button>

        <button
          onClick={handleShare}
          className="flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 transition"
        >
          <Share2 className="w-4 h-4" />
          <span>{copied ? "Copied!" : "Share"}</span>
        </button>
      </div>

      {/* Comments Section */}
      {showComments && (
        <div className="px-4 py-3 bg-gray-50 border-t border-gray-100 space-y-3">
          {comments.length === 0 ? (
            <p className="text-xs text-gray-400 text-center">No comments yet.</p>
          ) : (
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {comments.map((c) => (
                <div key={c.id} className="flex gap-2 items-start">
                  <div className="w-7 h-7 rounded-full bg-gray-300 text-gray-700 flex items-center justify-center text-xs font-semibold shrink-0">
                    {(c.profiles?.full_name || "U")[0].toUpperCase()}
                  </div>
                  <div className="bg-white px-3 py-2 rounded-xl border border-gray-200 text-xs flex-1">
                    <span className="font-semibold text-gray-900 block">
                      {c.profiles?.full_name || "User"}
                    </span>
                    <span className="text-gray-700">{c.content}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {currentUser && (
            <form onSubmit={handleAddComment} className="flex gap-2">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Write a comment..."
                className="flex-1 bg-white border border-gray-200 rounded-full px-3.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-pulse-500"
              />
              <button
                type="submit"
                disabled={!commentText.trim() || busy}
                className="p-2 rounded-full bg-pulse-500 text-white hover:bg-pulse-600 disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          )}
        </div>
      )}
    </article>
  );
}
