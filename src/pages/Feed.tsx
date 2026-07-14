import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useCommunity, generateId, type Post, type Comment } from "@/context/CommunityContext";
import { toast } from "sonner";
import {
  Heart,
  ChatCircle,
  Share,
  Warning,
  Calendar,
  Question,
  Star,
  Pencil,
  Image,
  MapPin,
  X,
} from "@phosphor-icons/react";

const postTypes = [
  { value: "general" as const, label: "General", icon: Pencil },
  { value: "alert" as const, label: "Alert", icon: Warning },
  { value: "event" as const, label: "Event", icon: Calendar },
  { value: "question" as const, label: "Question", icon: Question },
  { value: "recommendation" as const, label: "Recommend", icon: Star },
];

export default function Feed() {
  const { state, dispatch } = useCommunity();
  const { posts, user } = state;
  const [showPostForm, setShowPostForm] = useState(false);
  const [newPost, setNewPost] = useState({ type: "general" as Post["type"], title: "", content: "", category: "" });
  const [expandedPost, setExpandedPost] = useState<string | null>(null);
  const [commentText, setCommentText] = useState("");

  const handleCreatePost = () => {
    if (!user) { toast.error("Please sign in to create a post"); return; }
    if (!newPost.title.trim() || !newPost.content.trim()) {
      toast.error("Please fill in all fields");
      return;
    }
    const post: Post = {
      id: generateId(),
      userId: user.id,
      userName: user.name,
      userAvatar: user.avatar,
      type: newPost.type,
      title: newPost.title,
      content: newPost.content,
      images: [],
      location: user.neighborhood,
      timestamp: new Date().toISOString(),
      likes: 0,
      likedBy: [],
      comments: [],
      urgent: newPost.type === "alert",
      category: newPost.category || "general",
      pinned: false,
    };
    dispatch({ type: "ADD_POST", payload: post });
    setNewPost({ type: "general", title: "", content: "", category: "" });
    setShowPostForm(false);
    toast.success("Post created successfully!");
  };

  const handleLike = (postId: string) => {
    if (!user) { toast.error("Sign in to like posts"); return; }
    dispatch({ type: "LIKE_POST", payload: { postId, userId: user.id } });
  };

  const handleComment = (postId: string) => {
    if (!user) { toast.error("Sign in to comment"); return; }
    if (!commentText.trim()) return;
    const comment: Comment = {
      id: generateId(),
      userId: user.id,
      userName: user.name,
      userAvatar: user.avatar,
      content: commentText,
      timestamp: new Date().toISOString(),
    };
    dispatch({ type: "ADD_COMMENT", payload: { postId, comment } });
    setCommentText("");
    toast.success("Comment added!");
  };

  const formatTime = (ts: string) => {
    const d = new Date(ts);
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    return d.toLocaleDateString();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Community Feed</h1>
          <p className="text-muted-foreground text-sm">Stay connected with your neighborhood</p>
        </div>
        <button
          onClick={() => setShowPostForm(!showPostForm)}
          className="bg-primary text-primary-foreground px-4 py-2.5 rounded-xl font-medium text-sm hover:opacity-90 transition-all flex items-center gap-2 shadow-lg shadow-primary/25"
        >
          <Pencil size={16} weight="bold" />
          <span className="hidden sm:inline">New Post</span>
        </button>
      </div>

      {/* Create Post Form */}
      <AnimatePresence>
        {showPostForm && (
          <motion.div
            initial={{ opacity: 0, y: -20, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{ opacity: 0, y: -20, height: 0 }}
            className="bg-card border border-border rounded-2xl p-5 space-y-4 shadow-lg"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Create Post</h3>
              <button onClick={() => setShowPostForm(false)} className="text-muted-foreground hover:text-foreground">
                <X size={20} />
              </button>
            </div>
            <div className="flex gap-2 flex-wrap">
              {postTypes.map((t) => {
                const Icon = t.icon;
                const active = newPost.type === t.value;
                return (
                  <button
                    key={t.value}
                    onClick={() => setNewPost({ ...newPost, type: t.value })}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"
                    }`}
                  >
                    <Icon size={14} weight={active ? "fill" : "regular"} />
                    {t.label}
                  </button>
                );
              })}
            </div>
            <input
              placeholder="Post title..."
              value={newPost.title}
              onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
              className="w-full bg-muted/50 border border-border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
            <textarea
              placeholder="What's happening in your neighborhood?"
              value={newPost.content}
              onChange={(e) => setNewPost({ ...newPost, content: e.target.value })}
              rows={3}
              className="w-full bg-muted/50 border border-border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
            />
            <div className="flex items-center gap-2">
              <button className="flex items-center gap-1.5 text-muted-foreground text-sm hover:text-foreground px-3 py-1.5 rounded-lg hover:bg-muted transition-all">
                <Image size={16} /> Photo
              </button>
              <button className="flex items-center gap-1.5 text-muted-foreground text-sm hover:text-foreground px-3 py-1.5 rounded-lg hover:bg-muted transition-all">
                <MapPin size={16} /> Location
              </button>
            </div>
            <button
              onClick={handleCreatePost}
              className="w-full bg-primary text-primary-foreground py-2.5 rounded-xl font-medium text-sm hover:opacity-90 transition-all"
            >
              Post to Community
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Posts Feed */}
      {posts.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Pencil size={48} className="mx-auto mb-4 opacity-30" />
          <p className="font-medium">No posts yet</p>
          <p className="text-sm">Be the first to share something!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post, index) => (
            <motion.div
              key={post.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className={`bg-card border rounded-2xl overflow-hidden transition-all hover:shadow-md ${
                post.urgent ? "border-l-4 border-l-destructive border-border" : "border-border"
              }`}
            >
              {/* Post Header */}
              <div className="p-4 pb-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-sm">
                    {post.userName.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-sm truncate">{post.userName}</p>
                      {post.urgent && (
                        <span className="bg-destructive/10 text-destructive text-[10px] font-bold px-1.5 py-0.5 rounded flex items-center gap-1">
                          <Warning size={10} weight="fill" /> URGENT
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      <span className="capitalize">{post.type}</span> · {formatTime(post.timestamp)} · {post.location}
                    </p>
                  </div>
                </div>
              </div>

              {/* Post Content */}
              <div className="px-4 pb-3">
                <h3 className="font-semibold text-base mb-1">{post.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{post.content}</p>
              </div>

              {/* Post Actions */}
              <div className="px-4 py-2 border-t border-border flex items-center gap-4">
                <button
                  onClick={() => handleLike(post.id)}
                  className={`flex items-center gap-1.5 text-sm transition-all ${
                    user && post.likedBy.includes(user.id) ? "text-red-500" : "text-muted-foreground hover:text-red-400"
                  }`}
                >
                  <Heart size={18} weight={user && post.likedBy.includes(user.id) ? "fill" : "regular"} />
                  <span>{post.likes}</span>
                </button>
                <button
                  onClick={() => setExpandedPost(expandedPost === post.id ? null : post.id)}
                  className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-all"
                >
                  <ChatCircle size={18} />
                  <span>{post.comments.length}</span>
                </button>
                <button className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-all ml-auto">
                  <Share size={18} />
                </button>
              </div>

              {/* Comments Section */}
              <AnimatePresence>
                {expandedPost === post.id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="border-t border-border bg-muted/30"
                  >
                    <div className="p-4 space-y-3">
                      {post.comments.map((c) => (
                        <div key={c.id} className="flex gap-2">
                          <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center text-primary text-[10px] font-bold shrink-0">
                            {c.userName.charAt(0)}
                          </div>
                          <div className="bg-card rounded-xl px-3 py-2 flex-1">
                            <div className="flex items-center gap-2">
                              <p className="text-xs font-semibold">{c.userName}</p>
                              <span className="text-[10px] text-muted-foreground">{formatTime(c.timestamp)}</span>
                            </div>
                            <p className="text-sm">{c.content}</p>
                          </div>
                        </div>
                      ))}
                      {user && (
                        <div className="flex gap-2">
                          <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center text-primary text-[10px] font-bold shrink-0">
                            {user.name.charAt(0)}
                          </div>
                          <div className="flex-1 flex gap-2">
                            <input
                              value={commentText}
                              onChange={(e) => setCommentText(e.target.value)}
                              placeholder="Write a comment..."
                              className="flex-1 bg-card border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                              onKeyDown={(e) => e.key === "Enter" && handleComment(post.id)}
                            />
                            <button
                              onClick={() => handleComment(post.id)}
                              className="bg-primary text-primary-foreground px-3 py-2 rounded-xl text-sm font-medium hover:opacity-90"
                            >
                              Post
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}