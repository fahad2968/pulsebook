"use client";

import { useEffect, useState, useCallback } from "react";
import Navbar from "@/components/Navbar";
import CreatePost from "@/components/CreatePost";
import PostCard from "@/components/PostCard";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";
import { Loader2, AlertTriangle } from "lucide-react";

export default function HomePage() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  const fetchFeed = useCallback(async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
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
      .order("created_at", { ascending: false });

    if (!error && data) {
      setPosts(data);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    const init = async () => {
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();
      setUser(authUser || null);

      if (authUser) {
        const { data: prof } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", authUser.id)
          .single();
        setProfile(prof || null);
      }

      await fetchFeed();
    };

    init();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
      fetchFeed();
    });

    return () => subscription.unsubscribe();
  }, [fetchFeed]);

  const filteredPosts = posts.filter((p) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      p.content?.toLowerCase().includes(q) ||
      p.profiles?.full_name?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        user={user}
        profile={profile}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
      />

      <main className="max-w-2xl w-full mx-auto px-4 py-6 space-y-5 flex-1">
        {!isSupabaseConfigured && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex gap-3 items-start text-amber-900 text-sm">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Supabase Configuration Required</p>
              <p className="text-xs mt-1">
                Add <code className="bg-amber-100 px-1 rounded">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
                <code className="bg-amber-100 px-1 rounded">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> in{" "}
                <code className="bg-amber-100 px-1 rounded">.env.local</code> (or Vercel Environment Variables) and run{" "}
                <code className="bg-amber-100 px-1 rounded">supabase/schema.sql</code>.
              </p>
            </div>
          </div>
        )}

        <CreatePost user={user} profile={profile} onPostCreated={fetchFeed} />

        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-7 h-7 animate-spin text-pulse-500" />
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="bg-white rounded-xl p-8 text-center border border-gray-200 text-gray-500 text-sm">
            No posts found yet. Be the first to share something on PulseBook!
          </div>
        ) : (
          <div className="space-y-4">
            {filteredPosts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                currentUser={user}
                onUpdated={fetchFeed}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
