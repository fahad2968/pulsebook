"use client";

import { useState, useRef } from "react";
import { Image as ImageIcon, Video, Send, X, Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabaseClient";

export default function CreatePost({ user, profile, onPostCreated }) {
  const [content, setContent] = useState("");
  const [mediaFile, setMediaFile] = useState(null);
  const [mediaPreview, setMediaPreview] = useState(null);
  const [mediaType, setMediaType] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 25 * 1024 * 1024) {
      setError("File size must be under 25MB.");
      return;
    }

    setError("");
    const isVideo = file.type.startsWith("video/");
    setMediaType(isVideo ? "video" : "image");
    setMediaFile(file);
    setMediaPreview(URL.createObjectURL(file));
  };

  const clearMedia = () => {
    setMediaFile(null);
    setMediaPreview(null);
    setMediaType(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim() && !mediaFile) return;
    if (!user || !supabase) return;

    setLoading(true);
    setError("");

    try {
      let mediaUrl = null;

      if (mediaFile) {
        const ext = mediaFile.name.split(".").pop();
        const fileName = `${user.id}/${Date.now()}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from("media")
          .upload(fileName, mediaFile);

        if (uploadError) throw uploadError;

        const { data: publicUrlData } = supabase.storage
          .from("media")
          .getPublicUrl(fileName);

        mediaUrl = publicUrlData.publicUrl;
      }

      const { error: insertError } = await supabase.from("posts").insert({
        user_id: user.id,
        content: content.trim(),
        media_url: mediaUrl,
        media_type: mediaType,
      });

      if (insertError) throw insertError;

      setContent("");
      clearMedia();
      if (onPostCreated) onPostCreated();
    } catch (err) {
      setError(err.message || "Failed to publish post.");
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-5 border border-gray-200 text-center">
        <p className="text-gray-600 text-sm">
          Sign in to share posts, upload photos or videos, and join the conversation on{" "}
          <span className="font-semibold text-pulse-500">PulseBook</span>.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-200">
      <form onSubmit={handleSubmit}>
        <div className="flex gap-3">
          <div className="w-10 h-10 rounded-full bg-pulse-500 text-white flex items-center justify-center font-semibold shrink-0">
            {(profile?.full_name || user.email || "U")[0].toUpperCase()}
          </div>
          <textarea
            rows={3}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={`What's on your mind, ${
              profile?.full_name?.split(" ")[0] || "friend"
            }?`}
            className="w-full bg-[#f0f2f5] rounded-xl p-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-pulse-500"
          />
        </div>

        {mediaPreview && (
          <div className="relative mt-3 rounded-xl overflow-hidden border border-gray-200 bg-black/5">
            <button
              type="button"
              onClick={clearMedia}
              className="absolute top-2 right-2 z-10 bg-black/70 text-white p-1.5 rounded-full hover:bg-black transition"
            >
              <X className="w-4 h-4" />
            </button>
            {mediaType === "video" ? (
              <video src={mediaPreview} controls className="w-full max-h-80 object-contain" />
            ) : (
              <img
                src={mediaPreview}
                alt="Preview"
                className="w-full max-h-80 object-contain mx-auto"
              />
            )}
          </div>
        )}

        {error && <p className="text-xs text-red-600 mt-2">{error}</p>}

        <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,video/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 transition"
            >
              <ImageIcon className="w-5 h-5 text-green-600" />
              <span>Photo / Video</span>
            </button>
          </div>

          <button
            type="submit"
            disabled={loading || (!content.trim() && !mediaFile)}
            className="flex items-center gap-1.5 px-5 py-2 rounded-lg bg-pulse-500 text-white text-sm font-semibold hover:bg-pulse-600 disabled:opacity-50 transition"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
            <span>{loading ? "Posting..." : "Post"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
