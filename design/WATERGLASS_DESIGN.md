# Quest Lagoon — Waterglass Dashboard Spec

Standalone preview: `design/dashboard-v4-waterglass.html`

**Simple variant:** `design/dashboard-v5-simple.html` — versi to-the-point: top nav 3 halaman (Home / Quests / Stats), satu daftar quest, satu kartu kubus stats, tanpa sidebar, hero ilustrasi, activity chart, crew, notifikasi, atau search. Cocok kalau yang diinginkan cuma “lihat quest, selesaikan, lihat stats”.

Varian simple memakai layout **full-width desktop** (bukan kolom 1080px), quest list satu kolom atas-bawah, dan cube interaktif:
- Halaman Quests punya **rekap mingguan** (7 hari terakhir: total XP, quest, hari aktif, perbandingan vs minggu lalu, grafik batang per hari) dan **rekap bulanan** (30 hari terakhir: total XP, target 1.800 XP, quest selesai, hari aktif, rata-rata XP/hari, stat dominan).
- Rekap dihitung dari riwayat harian di `state.history`; hari ini dihitung langsung dari quest yang selesai, jadi angka berubah saat quest di-toggle.
- Daftar quest kini menampilkan tag tipe, stat yang naik, XP, dan status; quest yang belum selesai ditaruh di atas.
- Home punya strip ringkasan: selesai, tersisa, XP hari ini.
- Drag mouse / sentuhan untuk memutar bebas ke segala arah (X & Y).
- Ada inertia setelah dilepas, lalu kembali auto-spin pelan.
- Hover memberi tilt halus mengikuti posisi kursor.
- Tombol panah saat kubus fokus juga memutar kubus.
- Drag tidak memicu navigasi; klik tetap membuka halaman Stats.
- Menghormati `prefers-reduced-motion` (auto-spin dimatikan).

Arah visual: **airy · glassy · water**. Bukan pixel chunky, bukan dark cyberpunk. Panel seperti kaca tipis yang melayang di atas air, dengan ilustrasi lagoon yang tenang.

---

## 1. Palette (disampel dari referensi)

| Token | Hex | Pemakaian |
| --- | --- | --- |
| `--sky` | `#E9F6FE` | langit / background atas |
| `--sky2` | `#CFEAF9` | transisi langit |
| `--water` | `#8FC9E8` | air |
| `--water2` | `#6FB7E0` | air dalam |
| `--cream` | `#FBF8F1` | panel / kertas |
| `--sand` | `#F3E3C3` | aksen hangat |
| `--wood` | `#C4935E` | perahu / elemen kayu |
| `--leaf` | `#CFE7A8` | daun muda |
| `--leaf2` | `#9CC97E` | dedaunan |
| `--pine` | `#2F4A42` | heading / teks kuat |
| `--ink` | `#1F342D` | teks utama |
| `--muted` | `#52706B` | teks sekunder |
| `--teal` | `#2E9E9B` | aksi utama |
| `--blue` | `#4C8FD6` | aksi sekunder / XP |
| `--coral` | `#E8846B` | streak / peringatan |
| `--gold` | `#E7B36A` | hadiah / highlight |

Warna stat:
- FOCUS → biru `#4C8FD6`
- STRENGTH → hijau `#4FAE8A`
- CREATIVITY → ungu `#9B7BD4`
- SOCIAL → amber `#E0A85E`
- DISCIPLINE → teal `#2E9E9B`

---

## 2. Glass recipe

```css
background: linear-gradient(150deg, rgba(255,255,255,.82), rgba(228,246,252,.46));
border: 1px solid rgba(255,255,255,.85);
border-radius: 26px;
box-shadow:
  0 24px 60px rgba(38,96,128,.20),
  inset 0 1px 0 rgba(255,255,255,.95);
backdrop-filter: blur(18px) saturate(160%);
```

Aturan:
- Panel tidak pernah full opaque; background air harus tetap terlihat.
- Highlight tipis di tepi atas (inset) supaya terasa seperti kaca.
- Shadow berwarna biru-air, bukan hitam pekat.
- Sudut besar (18–34px), tidak ada sudut tajam.

---

## 3. Layout

### Desktop (≥1121px)
```
SIDEBAR 236px (glass, sticky, rounded)
┌─────────────────────────────────────────────────────────────┐
│ TOPBAR: search · streak · notif · avatar                    │
├─────────────────────────────────────────────────────────────┤
│ HERO (2 kolom)                                              │
│  kiri: kicker · H1 · deskripsi · CTA · chips                │
│  kanan: ilustrasi lagoon + stat cube + floating level card  │
├─────────────────────────────────────────────────────────────┤
│ SUMMARY: quest hari ini · XP · streak (3 kartu)             │
├───────────────────────────────────┬─────────────────────────┤
│ TODAY'S QUESTS (list + progress)  │ PLAYER (ring + XP)      │
│                                   │ STATS (5 bar)           │
├───────────────────────────────────┴─────────────────────────┤
│ ACTIVITY: 4 metrik + grafik mingguan/bulanan                │
└─────────────────────────────────────────────────────────────┘
```

### Tablet (641–1120px)
- Sidebar disembunyikan, bottom nav muncul.
- Hero jadi 1 kolom: teks di atas, ilustrasi di bawah.
- Quest + side rail jadi 1 kolom.
- Summary tetap 3 kolom (641–860px).

### Mobile (≤640px)
- Summary 1 kolom.
- Float level card diperkecil (ring 64px).
- Streak pill disembunyikan; bottom nav glass 5 item.
- Semua target sentuh ≥44px.

---

## 4. Komponen

### Hero
- `Fraunces` (serif lembut) untuk H1, `Inter` untuk body.
- Kicker uppercase + garis gradien.
- CTA: `+ Quest baru` (teal gradient), `Buka quest board` (glass).
- Chips ringkasan: total, selesai, XP, mood.
- Ilustrasi CSS: langit, matahari, perbukitan, air, shimmer, perahu, daun, gelembung.
- Floating card: XP ring + progress hari ini.
- **Stat cube**: kubus CSS 3D yang berputar pelan di area hero. Tiap sisi menampilkan satu stat (FOCUS, STRENGTH, CREATIVITY, SOCIAL, DISCIPLINE) dan satu sisi menampilkan LEVEL. Klik kubus → pindah ke halaman Stats. Nilai kubus ikut berubah saat quest diselesaikan.
- Kubus diposisikan di **atas-tengah area ilustrasi** supaya tidak menabrak matahari (kanan atas), perahu (kanan bawah), atau floating card (kiri bawah). Di mobile kubus diperkecil dan perahu disembunyikan.

### Quest row
- Checkbox 28px, judul, badge tipe, XP, stat, difficulty.
- Garis aksen kiri sesuai tipe quest.
- State selesai: opacity turun, judul dicoret, check terisi gradien.
- Hover: lift 2px + border teal.

### Player / Level
- Ring conic-gradient `--pct`.
- Rank otomatis: Wanderer → Beginner → Explorer → Luminary.
- XP bar + label `1.640 / 2.500 XP`.
- Next rank hint.

### Stats
- Bar vertikal list, warna per stat.
- Hint mapping: `dari STUDY`, `dari FITNESS`, dst.

### Activity
- Tab Weekly / Monthly.
- Weekly: 7 bar gradien teal.
- Monthly: list ringkasan per minggu.
- 4 metrik: planned, completed, completion rate, XP earned.

### Drawer
- Tambah quest: judul, tipe, difficulty, XP, deskripsi.
- Notifikasi: list.
- Glass, rounded 28px, slide dari kanan.

---

## 5. Interaksi (demo lokal)

### Navigasi
- Lima halaman: Home / Quests / Stats / Crew / Settings.
- Navigasi tersedia di sidebar, bottom nav (mobile), breadcrumb topbar, kubus, floating level card, dan side-note “Tide of the week”.
- **Hash routing**: setiap halaman punya URL sendiri (`#home`, `#quests`, `#stats`, `#crew`, `#settings`), jadi tombol back/forward browser berfungsi dan halaman bisa di-deep-link.
- Active state: pil gradient + garis aksen kiri di sidebar, indikator garis atas di bottom nav, `aria-current="page"`, breadcrumb, dan `document.title` ikut berubah.
- Keyboard: `1`–`5` pindah halaman, `/` fokus ke search, `Esc` menutup drawer/sidebar.
- Screen reader: ada live region yang mengumumkan halaman aktif.

### Konten
- Search: filter judul/tipe/stat, otomatis pindah ke Quests.
- Filter: All / To do / Done / Created.
- Toggle selesai: update XP, stat, level, progress, semua angka ringkasan, dan nilai pada kubus.
- Tambah quest: masuk ke list + filter Created.
- Notifikasi drawer, settings toggle, toast.
- `prefers-reduced-motion` mematikan animasi.
- Persistensi `localStorage` (`questLagoon`).

---

## 6. Mapping ke Remix + PostgreSQL

Rute:
```
app/routes/_index.tsx              → redirect /dashboard
app/routes/dashboard.tsx           → loader: user, quests hari ini, stats, activity
app/routes/quests.tsx              → board + filter + search
app/routes/quests.new.tsx          → action: create quest
app/routes/quests.$id.complete.tsx → action: toggle completion
app/routes/stats.tsx               → stats + level
app/routes/crew.tsx                → crew
app/routes/settings.tsx            → settings
```

Tabel:
```sql
users(id, handle, display_name, level, xp, xp_max, created_at)
quests(id, user_id, title, description, type, difficulty, xp_reward, created_at)
quest_completions(id, quest_id, user_id, completed_at)
user_stats(user_id, focus, strength, creativity, social, discipline)
xp_events(id, user_id, quest_id, amount, reason, created_at)
crew_members(crew_id, user_id, role)
```

Aturan:
- `type` → stat mapping di server, bukan client.
- Completion idempotent per quest per hari.
- XP + stat update dalam satu transaksi.
- Level threshold dihitung dari total XP.

Komponen React:
```
components/GlassPanel.tsx
components/QuestRow.tsx
components/LevelRing.tsx
components/StatBar.tsx
components/StatCube.tsx
components/ActivityChart.tsx
components/AppSidebar.tsx
components/BottomNav.tsx
components/QuestDrawer.tsx
```

Styling: Tailwind + CSS variables di atas; `backdrop-filter` dengan fallback `@supports`.

---

## 7. Catatan

- Semua ilustrasi dibuat dengan CSS; tidak memakai aset game/film mana pun.
- Font Google: Fraunces + Inter (bisa diganti self-host untuk produksi).
- Nama `Quest Lagoon` masih placeholder.
