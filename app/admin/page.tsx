"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { getCurrentUser, isAdmin, createClient } from "../lib/supabase";
import ShopMark from "../components/ShopMark";
import useDirectoryShops, { toDirectoryShop, type DirectoryShop } from "../lib/useDirectoryShops";

const ADMIN_EMAIL = "tkelite2004@gmail.com";
type Tab = "overview" | "users" | "shops" | "messages" | "requests";
type RequestView = "pending" | "processed";

type AdminUserRow = {
  id: string;
  role: string | null;
  full_name: string | null;
  phone: string | null;
  created_at: string;
  shop_id: number | null;
  email: string;
  last_sign_in_at: string | null;
};

type AdminConversationRow = {
  id: number;
  shop_name?: string | null;
  shop_id: number;
  last_message?: string | null;
  updated_at?: string | null;
};

type ShopRequestRow = {
  id: number;
  name: string;
  owner: string | null;
  phone: string | null;
  area: string | null;
  category: string | null;
  description: string | null;
  status: string;
  rejected_reason: string | null;
  user_id: string | null;
  created_at: string;
};

async function adminGetAllUsers(): Promise<AdminUserRow[]> {
  const s = createClient();
  const { data, error } = await s.rpc("admin_get_users");
  if (error) throw error;
  return (data ?? []) as AdminUserRow[];
}

async function adminGetAllConversations(): Promise<AdminConversationRow[]> {
  const s = createClient();
  const { data, error } = await s
    .from("conversations")
    .select("*")
    .order("updated_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as AdminConversationRow[];
}

async function adminGetAllRequests(): Promise<ShopRequestRow[]> {
  const s = createClient();
  const { data, error } = await s
    .from("shop_requests")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as ShopRequestRow[];
}

async function approveRequest(req: ShopRequestRow): Promise<DirectoryShop> {
  const s = createClient();
  const { data, error } = await s.rpc("approve_shop_request", { request_id: req.id });
  if (error) throw error;
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error("Approval completed without returning the created shop");
  }
  return toDirectoryShop(data);
}

async function rejectRequest(id: number, reason: string) {
  const s = createClient();
  const { error } = await s.rpc("reject_shop_request", { request_id: id, reason });
  if (error) throw error;
}

export default function AdminPage() {
  const { shops: directoryShops } = useDirectoryShops();
  const [shopOverrides, setShopOverrides] = useState<Record<string, DirectoryShop>>({});
  const shopsByKey = new Map(directoryShops.map(shop => [shop.directoryKey, shop]));
  for (const shop of Object.values(shopOverrides)) shopsByKey.set(shop.directoryKey, shop);
  const shops = Array.from(shopsByKey.values());
  const [user, setUser] = useState<Awaited<ReturnType<typeof getCurrentUser>>>(null);
  const [authorized, setAuthorized] = useState(false);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>("overview");
  const [requestView, setRequestView] = useState<RequestView>("pending");
  const [shopSearch, setShopSearch] = useState("");
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [convs, setConvs] = useState<AdminConversationRow[]>([]);
  const [requests, setRequests] = useState<ShopRequestRow[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [imageLoadingShopKey, setImageLoadingShopKey] = useState<string | null>(null);
  const [rejectModal, setRejectModal] = useState<{ id: number; name: string } | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const showToast = (msg: string, ok = true) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    getCurrentUser().then(async u => {
      if (!u) { window.location.href = "/auth/login"; return; }
      setUser(u);
      const adminCheck = await isAdmin(u.id);
      if (u.email !== ADMIN_EMAIL || !adminCheck) {
        setAuthorized(false); setLoading(false); return;
      }
      setAuthorized(true);
      setDataLoading(true);
      try {
        const results = await Promise.allSettled([
          adminGetAllUsers(), adminGetAllConversations(), adminGetAllRequests(),
        ]);
        const errors: string[] = [];
        const [userResult, conversationResult, requestResult] = results;
        if (userResult.status === "fulfilled") setUsers(userResult.value);
        else errors.push(String(userResult.reason));
        if (conversationResult.status === "fulfilled") setConvs(conversationResult.value);
        else errors.push(String(conversationResult.reason));
        if (requestResult.status === "fulfilled") setRequests(requestResult.value);
        else errors.push(String(requestResult.reason));
        for (const result of results) {
          if (result.status === "rejected") console.error("Admin data loading failed:", result.reason);
        }
        setLoadError(errors.length ? errors.join("; ") : null);
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        console.error("Admin data loading failed:", error);
        setLoadError(message);
      } finally {
        setDataLoading(false);
        setLoading(false);
      }
    });
  }, []);

  const handleApprove = async (req: ShopRequestRow) => {
    setActionLoading(req.id);
    try {
      const newShop = await approveRequest(req);
      setShopOverrides(prev => ({ ...prev, [newShop.directoryKey]: newShop }));
      setRequests(prev => prev.map(r => r.id === req.id ? { ...r, status: "approved" } : r));
      if (req.user_id) {
        setUsers(prev => prev.map(u => u.id === req.user_id ? { ...u, role: "shop_owner", shop_id: newShop.id } : u));
      }
      showToast(`✓ "${req.name}" approved and added to shops`);
    } catch (error) {
      showToast(error instanceof Error ? error.message : String(error), false);
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async () => {
    if (!rejectModal) return;
    setActionLoading(rejectModal.id);
    const modalRef = rejectModal; // capture before clearing
    try {
      await rejectRequest(modalRef.id, rejectReason);
      setRequests(prev => prev.map(r => r.id === modalRef.id
        ? { ...r, status: "rejected", rejected_reason: rejectReason }
        : r));
      showToast(`✗ "${modalRef.name}" rejected`);
      setRejectModal(null);
      setRejectReason("");
    } catch (error) {
      showToast(error instanceof Error ? error.message : String(error), false);
    } finally {
      setActionLoading(null);
    }
  };

  const uploadShopImage = async (shop: DirectoryShop, kind: "logo" | "photo", file: File) => {
    if (!file.type.startsWith("image/")) {
      showToast("Choose an image file", false);
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      showToast("Images must be 8 MB or smaller", false);
      return;
    }

    setImageLoadingShopKey(shop.directoryKey);
    try {
      const client = createClient();
      const extension = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
      const objectPath = `${shop.source}-${shop.id}/${kind}-${Date.now()}.${extension}`;
      const { error: uploadError } = await client.storage
        .from("shop-media")
        .upload(objectPath, file, { contentType: file.type });
      if (uploadError) throw uploadError;

      const imageUrl = client.storage.from("shop-media").getPublicUrl(objectPath).data.publicUrl;
      const currentPhotos = shop.photos;
      const updatedShop = kind === "logo"
        ? { ...shop, logo_url: imageUrl }
        : { ...shop, photos: [...currentPhotos, imageUrl] };
      try {
        if (shop.source === "database") {
          const update = kind === "logo"
            ? { logo_url: imageUrl }
            : { photos: updatedShop.photos };
          const { error } = await client.from("shops").update(update).eq("id", shop.id);
          if (error) throw error;
        } else {
          const { error } = await client.from("shop_media").upsert({
            directory_key: shop.directoryKey,
            logo_url: updatedShop.logo_url,
            photos: updatedShop.photos,
          }, { onConflict: "directory_key" });
          if (error) throw error;
        }
      } catch (error) {
        const { error: cleanupError } = await client.storage.from("shop-media").remove([objectPath]);
        if (cleanupError) console.error("Failed to clean up an unused shop image:", cleanupError);
        throw error;
      }

      setShopOverrides(prev => ({ ...prev, [shop.directoryKey]: updatedShop }));
      showToast(kind === "logo" ? "Shop logo updated" : "Shop photo added");
    } catch (error) {
      console.error("Shop image upload failed:", error);
      showToast(error instanceof Error ? error.message : String(error), false);
    } finally {
      setImageLoadingShopKey(null);
    }
  };

  if (loading) return (
    <div style={{ minHeight:"100vh", background:"var(--bg)", display:"flex", alignItems:"center", justifyContent:"center" }}>
      <div style={{ width:36, height:36, borderRadius:"50%", border:"3px solid var(--accent)", borderTopColor:"transparent", animation:"spin 1s linear infinite" }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  if (!authorized) return (
    <div style={{ minHeight:"100vh", background:"var(--bg)", display:"flex", alignItems:"center", justifyContent:"center", flexDirection:"column", gap:16 }}>
      <p style={{ color:"var(--text-tertiary)", fontSize:15, margin:0 }}>Access denied</p>
      <Link href="/" style={{ color:"var(--accent)", fontSize:13, textDecoration:"none" }}>← Go home</Link>
    </div>
  );

  const carOwners = users.filter(u => !u.role || u.role === "car_owner");
  const shopOwners = users.filter(u => u.role === "shop_owner");
  const pendingRequests = requests.filter(r => r.status === "pending");
  const processedRequests = requests.filter(r => r.status !== "pending");
  const visibleRequests = requestView === "pending" ? pendingRequests : processedRequests;
  const filteredShops = shops.filter(shop =>
    `${shop.name} ${shop.area.en} ${shop.area.ar}`.toLocaleLowerCase().includes(shopSearch.trim().toLocaleLowerCase())
  );

  const statCard = (val: string|number, lbl: string, color="var(--accent)") => (
    <div key={lbl} style={{ background:"var(--bg-card)", border:"1px solid var(--border)", borderRadius:16, padding:"22px 24px" }}>
      <div style={{ fontSize:32, fontWeight:900, color, letterSpacing:"-0.02em" }}>{val}</div>
      <div style={{ fontSize:12, color:"var(--text-tertiary)", marginTop:6, fontWeight:600 }}>{lbl}</div>
    </div>
  );

  const TH = ({ children }: { children: React.ReactNode }) => (
    <th style={{ textAlign:"left", padding:"11px 16px", fontSize:11, fontWeight:700, color:"var(--text-tertiary)", textTransform:"uppercase", letterSpacing:".06em", borderBottom:"1px solid var(--border)", whiteSpace:"nowrap" }}>{children}</th>
  );
  const TD = ({ children, muted=false }: { children: React.ReactNode; muted?: boolean }) => (
    <td style={{ padding:"12px 16px", fontSize:13, color:muted?"var(--text-tertiary)":"var(--text-primary)", borderBottom:"1px solid var(--border)" }}>{children}</td>
  );

  const roleBadge = (role: string) => (
    <span style={{ fontSize:11, padding:"2px 9px", borderRadius:99, fontWeight:700,
      background:role==="shop_owner"?"var(--accent-muted)":"var(--bg-secondary)",
      color:role==="shop_owner"?"var(--accent)":"var(--text-secondary)",
      border:`1px solid ${role==="shop_owner"?"var(--accent-border)":"var(--border)"}`
    }}>
      {role==="shop_owner"?"Shop owner":"Car owner"}
    </span>
  );

  const statusBadge = (status: string) => {
    const map: Record<string, { bg: string; color: string; border: string; label: string }> = {
      pending:  { bg:"color-mix(in srgb, var(--signal-amber) 12%, transparent)", color:"var(--signal-amber-text)", border:"color-mix(in srgb, var(--signal-amber-text) 24%, transparent)", label:"Pending" },
      approved: { bg:"var(--accent-muted)", color:"var(--accent)", border:"var(--accent-border)", label:"Approved" },
      rejected: { bg:"color-mix(in srgb, var(--alert-text) 12%, transparent)", color:"var(--alert-text)", border:"color-mix(in srgb, var(--alert-text) 24%, transparent)", label:"Rejected" },
    };
    const s = map[status] ?? map.pending;
    return (
      <span style={{ fontSize:11, padding:"2px 9px", borderRadius:99, fontWeight:700,
        background:s.bg, color:s.color, border:`1px solid ${s.border}`
      }}>{s.label}</span>
    );
  };

  return (
    <div style={{ minHeight:"100vh", background:"var(--bg)", color:"var(--text-primary)", fontFamily:"-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>

      {/* Toast */}
      {toast && (
        <div style={{
          position:"fixed", bottom:24, right:24, zIndex:1000,
          background:toast.ok?"#10B981":"#EF4444", color:"#fff",
          padding:"12px 20px", borderRadius:12, fontSize:13, fontWeight:600,
          boxShadow:"0 4px 24px rgba(0,0,0,.4)", transition:"opacity .3s"
        }}>{toast.msg}</div>
      )}

      {/* Reject modal */}
      {rejectModal && (
        <div style={{
          position:"fixed", inset:0, zIndex:200, background:"rgba(0,0,0,.7)",
          display:"flex", alignItems:"center", justifyContent:"center"
        }}>
          <div style={{ background:"var(--bg-card)", border:"1px solid var(--border)", borderRadius:20, padding:32, width:420, maxWidth:"90vw" }}>
            <h3 style={{ margin:"0 0 8px", color:"var(--text-primary)", fontSize:17, fontWeight:800 }}>Reject "{rejectModal.name}"</h3>
            <p style={{ margin:"0 0 20px", color:"var(--text-secondary)", fontSize:13 }}>Optionally provide a reason (visible to admin only for now).</p>
            <textarea
              value={rejectReason}
              onChange={e => setRejectReason(e.target.value)}
              placeholder="Reason (optional)..."
              rows={3}
              style={{
                width:"100%", background:"var(--bg-secondary)", border:"1px solid var(--border-strong)",
                borderRadius:10, padding:"10px 14px", color:"var(--text-primary)", fontSize:13,
                fontFamily:"inherit", resize:"none", outline:"none", boxSizing:"border-box"
              }}
            />
            <div style={{ display:"flex", gap:10, marginTop:20, justifyContent:"flex-end" }}>
              <button onClick={() => { setRejectModal(null); setRejectReason(""); }} disabled={actionLoading === rejectModal.id} style={{
                padding:"9px 20px", borderRadius:10, border:"1px solid var(--border-strong)",
                background:"transparent", color:"var(--text-secondary)", fontSize:13, fontWeight:600, cursor:"pointer", fontFamily:"inherit"
              }}>Cancel</button>
              <button onClick={handleReject} disabled={actionLoading === rejectModal.id} style={{
                padding:"9px 20px", borderRadius:10, border:"none",
                background:"#EF4444", color:"#fff", fontSize:13, fontWeight:700, cursor:"pointer", fontFamily:"inherit"
              }}>
                {actionLoading === rejectModal.id ? "Rejecting..." : "Confirm Reject"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Nav */}
      <nav style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"0 28px", height:64, borderBottom:"1px solid var(--border)", background:"var(--bg-secondary)", position:"sticky", top:0, zIndex:50 }}>
        <div style={{ display:"flex", alignItems:"center", gap:12 }}>
          <div style={{ padding:"5px 9px", borderRadius:10, background:"var(--accent-muted)", border:"1px solid var(--accent-border)" }}>
            <Image src="/warsha-logo-en.png" alt="Warsha" width={94} height={32} style={{ display:"block", width:94, height:32, objectFit:"contain", filter:"brightness(0) invert(1)" }} />
          </div>
          <span style={{ fontSize:11, color:"var(--accent)", fontWeight:700, padding:"3px 10px", borderRadius:99, background:"var(--accent-muted)", border:"1px solid var(--accent-border)" }}>ADMIN</span>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:16 }}>
          <span style={{ fontSize:12, color:"var(--text-tertiary)" }}>{user?.email}</span>
          <Link href="/" style={{ fontSize:12, color:"var(--accent)", textDecoration:"none", fontWeight:600 }}>← Back to site</Link>
        </div>
      </nav>

      <div style={{ maxWidth:1100, margin:"0 auto", padding:"36px 28px" }}>

        {/* Tabs */}
        <div style={{ display:"flex", gap:2, marginBottom:28, borderBottom:"1px solid var(--border)", overflowX:"auto" }}>
          {(["overview","users","shops","messages","requests"] as Tab[]).map(t => (
            <button key={t} onClick={() => setTab(t)} style={{
              padding:"10px 20px", fontSize:13, fontWeight:600, fontFamily:"inherit",
              background:"transparent", border:"none", cursor:"pointer",
              color:tab===t?"var(--accent)":"var(--text-tertiary)",
              borderBottom:tab===t?"2px solid var(--accent)":"2px solid transparent",
              marginBottom:-1, textTransform:"capitalize", position:"relative"
            }}>
              {t}
              {t === "requests" && pendingRequests.length > 0 && (
                <span style={{
                  position:"absolute", top:6, right:4,
                  background:"#EF4444", color:"#fff", fontSize:10, fontWeight:800,
                  borderRadius:99, padding:"1px 6px", lineHeight:"16px"
                }}>{pendingRequests.length}</span>
              )}
            </button>
          ))}
        </div>

        {loadError && (
          <div role="alert" style={{ marginBottom:20, padding:"12px 16px", borderRadius:12, border:"1px solid rgba(239,68,68,.3)", background:"rgba(239,68,68,.08)", color:"#FCA5A5", fontSize:13 }}>
            Could not load admin data: {loadError}
          </div>
        )}

        {dataLoading ? (
          <div style={{ textAlign:"center", padding:"80px 0", color:"var(--text-tertiary)" }}>Loading data...</div>
        ) : (
          <>
            {/* OVERVIEW */}
            {tab==="overview" && (
              <div>
                <h2 style={{ fontSize:20, fontWeight:800, color:"var(--text-primary)", margin:"0 0 24px" }}>Overview</h2>
                <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(180px,1fr))", gap:12, marginBottom:40 }}>
                  {statCard(users.length, "Total users")}
                  {statCard(carOwners.length, "Car owners", "var(--text-secondary)")}
                  {statCard(shopOwners.length, "Shop owners", "var(--accent)")}
                  {statCard(shops.length, "Shops in directory", "var(--text-secondary)")}
                  {statCard(convs.length, "Conversations", "var(--signal-amber-text)")}
                  {statCard(pendingRequests.length, "Pending requests", "var(--alert-text)")}
                </div>

                <h3 style={{ fontSize:15, fontWeight:700, color:"var(--text-primary)", margin:"0 0 14px" }}>Latest signups</h3>
                <div style={{ background:"var(--bg-card)", border:"1px solid var(--border)", borderRadius:14, overflow:"hidden" }}>
                  <table style={{ width:"100%", borderCollapse:"collapse" }}>
                    <thead><tr><TH>Name</TH><TH>Email</TH><TH>Role</TH><TH>Phone</TH><TH>Joined</TH><TH>Last seen</TH></tr></thead>
                    <tbody>
                      {users.slice(0,10).map(u => (
                        <tr key={u.id}>
                          <TD>{u.full_name || "—"}</TD>
                          <TD>{u.email}</TD>
                          <TD>{roleBadge(u.role ?? "car_owner")}</TD>
                          <TD muted>{u.phone || "—"}</TD>
                          <TD muted>{new Date(u.created_at).toLocaleDateString("en-GB")}</TD>
                          <TD muted>{u.last_sign_in_at ? new Date(u.last_sign_in_at).toLocaleDateString("en-GB") : "—"}</TD>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* USERS */}
            {tab==="users" && (
              <div>
                <h2 style={{ fontSize:20, fontWeight:800, color:"var(--text-primary)", margin:"0 0 24px" }}>All users ({users.length})</h2>
                <div style={{ background:"var(--bg-card)", border:"1px solid var(--border)", borderRadius:14, overflow:"hidden" }}>
                  <table style={{ width:"100%", borderCollapse:"collapse" }}>
                    <thead><tr><TH>Name</TH><TH>Email</TH><TH>Role</TH><TH>Phone</TH><TH>Joined</TH><TH>Last seen</TH></tr></thead>
                    <tbody>
                      {users.map(u => (
                        <tr key={u.id}>
                          <TD>{u.full_name || "—"}</TD>
                          <TD><span style={{ fontSize:12, color:"var(--text-secondary)" }}>{u.email}</span></TD>
                          <TD>{roleBadge(u.role ?? "car_owner")}</TD>
                          <TD muted>{u.phone || "—"}</TD>
                          <TD muted>{new Date(u.created_at).toLocaleDateString("en-GB")}</TD>
                          <TD muted>{u.last_sign_in_at ? new Date(u.last_sign_in_at).toLocaleDateString("en-GB") : "—"}</TD>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* SHOPS */}
            {tab==="shops" && (
              <div>
                <h2 style={{ fontSize:20, fontWeight:800, color:"var(--text-primary)", margin:"0 0 24px" }}>All shops ({shops.length})</h2>
                <input
                  type="search"
                  value={shopSearch}
                  onChange={event => setShopSearch(event.target.value)}
                  placeholder="Search shops by name or area"
                  aria-label="Search shops by name or area"
                  style={{ width:"100%", maxWidth:420, marginBottom:14, padding:"11px 14px", borderRadius:10, border:"1px solid var(--border-strong)", background:"var(--bg-card)", color:"var(--text-primary)", outline:"none", font:"inherit" }}
                />
                <div style={{ background:"var(--bg-card)", border:"1px solid var(--border)", borderRadius:14, overflowX:"auto" }}>
                  <table style={{ width:"100%", minWidth:1120, borderCollapse:"collapse" }}>
                    <thead><tr><TH>ID</TH><TH>Shop</TH><TH>Category</TH><TH>Area</TH><TH>Rating</TH><TH>Phone</TH><TH>Logo & photos</TH></tr></thead>
                    <tbody>
                      {filteredShops.map(s => (
                        <tr key={s.directoryKey}>
                          <TD muted>#{s.id}</TD>
                          <TD>
                            <div style={{ display:"flex", alignItems:"center", gap:10, minWidth:170 }}>
                              <ShopMark name={s.name} accent="#8AA9A2" logoUrl={s.logo_url} size={36} />
                              <span>{s.name}</span>
                            </div>
                          </TD>
                          <TD muted>{s.category}</TD>
                          <TD muted>{s.area.en}</TD>
                          <TD><span style={{ color:"var(--signal-amber)", fontWeight:700 }}> {s.rating}</span></TD>
                          <TD muted>{s.phone || "—"}</TD>
                          <TD>
                            <div style={{ display:"flex", alignItems:"center", gap:8, minWidth:250, flexWrap:"wrap" }}>
                              {Array.isArray(s.photos) && s.photos.slice(0, 3).map((photo:string, index:number) => (
                                <Image key={`${photo}-${index}`} src={photo} alt={`${s.name} photo ${index + 1}`} width={38} height={38} unoptimized style={{ width:38, height:38, borderRadius:8, objectFit:"cover", border:"1px solid var(--border-strong)" }} />
                              ))}
                              <label style={{ padding:"7px 10px", borderRadius:9, border:"1px solid var(--border-strong)", color:"var(--text-secondary)", background:"var(--bg-card-hover)", fontSize:11, fontWeight:700, cursor:imageLoadingShopKey === s.directoryKey ? "wait" : "pointer", whiteSpace:"nowrap" }}>
                                {imageLoadingShopKey === s.directoryKey ? "Uploading..." : "Update logo"}
                                <input type="file" accept="image/*" disabled={imageLoadingShopKey === s.directoryKey} onChange={event => {
                                  const file = event.currentTarget.files?.[0];
                                  if (file) void uploadShopImage(s, "logo", file);
                                  event.currentTarget.value = "";
                                }} style={{ display:"none" }} />
                              </label>
                              <label style={{ padding:"7px 10px", borderRadius:9, border:"1px solid var(--border-strong)", color:"var(--text-secondary)", background:"var(--bg-card-hover)", fontSize:11, fontWeight:700, cursor:imageLoadingShopKey === s.directoryKey ? "wait" : "pointer", whiteSpace:"nowrap" }}>
                                Add photo ({Array.isArray(s.photos) ? s.photos.length : 0})
                                <input type="file" accept="image/*" disabled={imageLoadingShopKey === s.directoryKey} onChange={event => {
                                  const file = event.currentTarget.files?.[0];
                                  if (file) void uploadShopImage(s, "photo", file);
                                  event.currentTarget.value = "";
                                }} style={{ display:"none" }} />
                              </label>
                            </div>
                          </TD>
                        </tr>
                      ))}
                      {filteredShops.length === 0 && (
                        <tr><TD muted>No shops match this search.</TD></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* MESSAGES */}
            {tab==="messages" && (
              <div>
                <h2 style={{ fontSize:20, fontWeight:800, color:"var(--text-primary)", margin:"0 0 24px" }}>Conversations ({convs.length})</h2>
                {convs.length === 0 ? (
                  <div style={{ textAlign:"center", padding:"60px 0", color:"var(--text-tertiary)" }}>No conversations yet</div>
                ) : (
                  <div style={{ background:"var(--bg-card)", border:"1px solid var(--border)", borderRadius:14, overflow:"hidden" }}>
                    <table style={{ width:"100%", borderCollapse:"collapse" }}>
                      <thead><tr><TH>Conv ID</TH><TH>Shop</TH><TH>Last message</TH><TH>Date</TH></tr></thead>
                      <tbody>
                        {convs.map(c => (
                          <tr key={c.id}>
                            <TD muted>#{c.id}</TD>
                            <TD>{c.shop_name || c.shop_id}</TD>
                            <TD>{c.last_message || "—"}</TD>
                            <TD muted>{c.updated_at ? new Date(c.updated_at).toLocaleDateString("en-GB") : "—"}</TD>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* REQUESTS */}
            {tab==="requests" && (
              <div>
                <h2 style={{ fontSize:20, fontWeight:800, color:"var(--text-primary)", margin:"0 0 6px" }}>
                  {requestView === "pending" ? "Pending requests" : "Processed requests"}
                  {" "}({visibleRequests.length})
                </h2>
                <p style={{ margin:"0 0 24px", fontSize:13, color:"var(--text-secondary)" }}>
                  Approved requests publish a shop listing; rejected requests stay available in processed history.
                </p>

                <div style={{ display:"flex", gap:8, marginBottom:18 }}>
                  {(["pending", "processed"] as RequestView[]).map(view => (
                    <button key={view} type="button" onClick={() => setRequestView(view)} style={{
                      padding:"8px 14px", borderRadius:10, border:`1px solid ${requestView === view ? "var(--border-accent)" : "var(--border)"}`,
                      background:requestView === view ? "var(--accent-muted)" : "var(--bg-card)",
                      color:requestView === view ? "var(--accent-hover)" : "var(--text-tertiary)", fontSize:12, fontWeight:700,
                      fontFamily:"inherit", cursor:"pointer",
                    }}>
                      {view === "pending" ? `Pending · ${pendingRequests.length}` : `Processed · ${processedRequests.length}`}
                    </button>
                  ))}
                </div>

                {visibleRequests.length === 0 ? (
                  <div style={{ textAlign:"center", padding:"60px 0", color:"var(--text-tertiary)", background:"var(--bg-card)", border:"1px solid var(--border)", borderRadius:14 }}>
                    {requestView === "pending" ? "No pending requests" : "No processed requests yet"}
                  </div>
                ) : (
                  <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
                    {visibleRequests.map(r => (
                      <div key={r.id} style={{
                        background:"var(--bg-card)", border:"1px solid var(--border)", borderRadius:16,
                        padding:"20px 24px", display:"flex", alignItems:"flex-start",
                        gap:20, flexWrap:"wrap"
                      }}>
                        {/* Info */}
                        <div style={{ flex:1, minWidth:220 }}>
                          <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:8 }}>
                            <span style={{ fontSize:15, fontWeight:800, color:"var(--text-primary)" }}>{r.name}</span>
                            {statusBadge(r.status)}
                          </div>
                          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"4px 24px" }}>
                            {[
                              ["Owner",    r.owner],
                              ["Phone",    r.phone],
                              ["Area",     r.area],
                              ["Category", r.category],
                            ].map(([label, val]) => (
                              <div key={label}>
                                <span style={{ fontSize:11, color:"var(--text-tertiary)", fontWeight:700, textTransform:"uppercase", letterSpacing:".05em" }}>{label} </span>
                                <span style={{ fontSize:13, color:"var(--text-primary)" }}>{val || "—"}</span>
                              </div>
                            ))}
                          </div>
                          {r.description && (
                            <p style={{ margin:"10px 0 0", fontSize:13, color:"var(--text-secondary)", lineHeight:1.5 }}>{r.description}</p>
                          )}
                          {r.status === "rejected" && r.rejected_reason && (
                            <p style={{ margin:"10px 0 0", fontSize:12, color:"#EF4444" }}>
                              Reason: {r.rejected_reason}
                            </p>
                          )}
                          <p style={{ margin:"10px 0 0", fontSize:11, color:"var(--text-tertiary)" }}>
                            Submitted {new Date(r.created_at).toLocaleDateString("en-GB")}
                          </p>
                        </div>

                        {/* Actions — only for pending */}
                        {r.status === "pending" && (
                          <div style={{ display:"flex", gap:8, alignItems:"center", flexShrink:0 }}>
                            <button
                              onClick={() => handleApprove(r)}
                              disabled={actionLoading === r.id}
                              style={{
                                padding:"9px 20px", borderRadius:10, border:"none",
                                background:"var(--accent)", color:"var(--text-inverse)", fontSize:13,
                                fontWeight:700, cursor:"pointer", fontFamily:"inherit",
                                opacity: actionLoading === r.id ? 0.6 : 1
                              }}
                            >
                              {actionLoading === r.id ? "Approving..." : "✓ Approve"}
                            </button>
                            <button
                              onClick={() => setRejectModal({ id: r.id, name: r.name })}
                              disabled={actionLoading === r.id}
                              style={{
                                padding:"9px 20px", borderRadius:10,
                                border:"1px solid rgba(239,68,68,.3)",
                                background:"rgba(239,68,68,.08)", color:"#EF4444",
                                fontSize:13, fontWeight:700, cursor:"pointer", fontFamily:"inherit"
                              }}
                            >
                              ✕ Reject
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}
