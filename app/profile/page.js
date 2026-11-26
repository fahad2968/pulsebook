"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import PostCard from "@/components/PostCard";
import { supabase } from "@/lib/supabaseClient";
import { Loader2, Save } from "lucide-react";

export default function ProfilePage() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [fullName, setFullName] = useState("");
  const [bio, setBio] = useState("");
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");
  const router = useRouter();

  const loadData = useCallback(async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    const {
      data: { user: authUser },
    } = await supabase.auth.getUser();

    if (!authUser) {
      router.push("/login");
      return;
    }

    setUser(authUser);

    const { data: prof } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", authUser.id)
      .single();

    if (prof) {
      setProfile(prof);
      setFullName(prof.full_name || "");
      setBio(prof.bio || "");
    }

    const { data: userPosts } = await supabase
      .from("posts")
      .select(
        `
        *,
        profiles:user_id (id, full_name, avatar_url),
        post_likes (id, user_id),
        comments (
          id,
          content,
          created_at,
          user_id,
          profiles:user_id (full_name)
        )
      `
      )
      .eq("user_id", authUser.id)
      .order("created_at", { ascending: false });

    setPosts(userPosts || []);
    setLoading(false);
  }, [router]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!user || !supabase) return;
    setSaving(true);
    setSavedMsg("");

    await supabase
      .from("profiles")
      .update({ full_name: fullName.trim(), bio: bio.trim() })
      .eq("id", user.id);

    setSaving(false);
    setSavedMsg("Profile updated!");
    loadData();
    setTimeout(() => setSavedMsg(""), 2500);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar user={user} profile={profile} />

      <main className="max-w-2xl w-full mx-auto px-4 py-6 space-y-6">
        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-7 h-7 animate-spin text-pulse-500" />
          </div>
        ) : (
          <>
            <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center gap-4 mb-5">
                <div className="w-16 h-16 rounded-full bg-pulse-500 text-white flex items-center justify-center font-bold text-2xl">
                  {(fullName || "U")[0].toUpperCase()}
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900">{fullName}</h1>
                  <p className="text-xs text-gray-500">{user?.email}</p>
                </div>
              </div>

              <form onSubmit={handleSaveProfile} className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-pulse-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Bio
                  </label>
                  <textarea
                    rows={2}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-pulse-500"
                  />
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-pulse-500 text-white text-sm font-medium hover:bg-pulse-600 transition"
                  >
                    <Save className="w-4 h-4" />
                    <span>{saving ? "Saving..." : "Save Profile"}</span>
                  </button>
                  {savedMsg && (
                    <span className="text-xs text-green-600 font-medium">{savedMsg}</span>
                  )}
                </div>
              </form>
            </section>

            <section className="space-y-4">
              <h2 className="text-base font-bold text-gray-800">
                Your Posts ({posts.length})
              </h2>
              {posts.length === 0 ? (
                <div className="bg-white rounded-xl p-6 text-center text-sm text-gray-500 border border-gray-200">
                  You haven&apos;t posted anything yet.
                </div>
              ) : (
                posts.map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    currentUser={user}
                    onUpdated={loadData}
                  />
                ))
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}
