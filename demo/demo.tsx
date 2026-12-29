import { useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Collapse, FadeSwap, NAV_BACK, NAV_FORWARD, PageTransition, Pressable, Reveal, Skeleton,
  TabIndicator, haptic, navigateWithTransition, setMotionPreference, usePrefersReducedMotion,
} from "../src/motion";
import { Sheet } from "../src/motion/sheet";
import { AnimatedList, MotionProvider } from "../src/motion/list";
import { Toaster, toast } from "../src/motion/toast";
import { MoneyTicker, NumberTicker } from "../src/motion/number";

type Order = { id: number; no: string; customer: string; total: number; channel: string };
const NAMES = ["คุณนิด", "คุณบี", "ร้านใจดี", "คุณต้น", "คุณแพร", "คุณโอ๊ต", "คุณมายด์"];
const CHANNELS = ["Shopee", "LINE", "TikTok", "หน้าร้าน", "Lazada"];
let seq = 1040;
const newOrder = (): Order => ({
  id: ++seq,
  no: `SO-${seq}`,
  customer: NAMES[seq % NAMES.length],
  total: Math.round(300 + Math.random() * 4000),
  channel: CHANNELS[seq % CHANNELS.length],
});

const TABS = [
  { key: "orders", label: "ออเดอร์" },
  { key: "chat", label: "แชท" },
  { key: "ship", label: "แพ็ก&ส่ง" },
  { key: "pc", label: "PC" },
  { key: "more", label: "เพิ่มเติม" },
];

function App() {
  const [tab, setTab] = useState("orders");
  const [detail, setDetail] = useState<Order | null>(null);
  const [orders, setOrders] = useState<Order[]>(() => Array.from({ length: 4 }, newOrder));
  const tabsRef = useRef<HTMLDivElement>(null);
  const total = orders.reduce((s, o) => s + o.total, 0);

  const openOrder = (o: Order) => navigateWithTransition(() => setDetail(o), NAV_FORWARD);
  const back = () => navigateWithTransition(() => setDetail(null), NAV_BACK);
  const ship = (o: Order) => {
    setOrders((list) => list.filter((x) => x.id !== o.id));
    haptic("success");
    toast.success(`ส่ง ${o.no} แล้ว`);
  };

  return (
    <div className="phone m-app">
      <header className="bar">
        {detail ? (
          <Pressable className="icon-btn" onClick={back} aria-label="ย้อนกลับ">‹</Pressable>
        ) : null}
        <h1>{detail ? detail.no : TABS.find((t) => t.key === tab)!.label}</h1>
      </header>

      <main className="screen">
        {detail ? (
          <PageTransition key={`d-${detail.id}`}>
            <OrderDetail order={detail} onShip={() => { ship(detail); back(); }} />
          </PageTransition>
        ) : tab === "orders" ? (
          <PageTransition key="orders">
            <section className="stack">
              <div className="card stat">
                <span className="muted">ยอดรอส่งวันนี้</span>
                <MoneyTicker value={total} className="big" />
                <span className="muted"><NumberTicker value={orders.length} /> ออเดอร์</span>
              </div>
              <div className="row-actions">
                <Pressable className="btn primary" hapticOnPress="tap" onClick={() => setOrders((l) => [newOrder(), ...l])}>
                  + ออเดอร์ใหม่เข้า
                </Pressable>
              </div>
              <AnimatedList
                items={orders}
                getKey={(o) => o.id}
                className="list"
                renderItem={(o) => (
                  <div className="card order">
                    <Pressable as="div" role="button" tabIndex={0} className="order-main" onClick={() => openOrder(o)}>
                      <strong>{o.no}</strong>
                      <span className="muted">{o.customer} · {o.channel}</span>
                    </Pressable>
                    <div className="order-side">
                      <span>฿{o.total.toLocaleString("th-TH")}</span>
                      <Pressable className="btn small" onClick={() => ship(o)}>ส่งแล้ว</Pressable>
                    </div>
                  </div>
                )}
              />
              {orders.length === 0 && <Reveal className="muted center">ส่งครบทุกออเดอร์แล้ว</Reveal>}
            </section>
          </PageTransition>
        ) : tab === "more" ? (
          <PageTransition key="more"><MoreScreen /></PageTransition>
        ) : (
          <PageTransition key={tab}>
            <section className="stack">
              {[0, 1, 2].map((i) => (
                <Reveal key={i} index={i} className="card">หน้า “{TABS.find((t) => t.key === tab)!.label}” ตัวอย่างการ์ด {i + 1}</Reveal>
              ))}
            </section>
          </PageTransition>
        )}
      </main>

      {!detail && (
        <nav className="tabs" ref={tabsRef}>
          <TabIndicator containerRef={tabsRef} activeKey={tab} variant="pill" />
          {TABS.map((t) => (
            <Pressable
              key={t.key}
              data-tab-key={t.key}
              className={`tab ${tab === t.key ? "on" : ""}`}
              hapticOnPress="tap"
              onClick={() => navigateWithTransition(() => setTab(t.key))}
            >
              {t.label}
            </Pressable>
          ))}
        </nav>
      )}
    </div>
  );
}

function OrderDetail({ order, onShip }: { order: Order; onShip: () => void }) {
  const [loading, setLoading] = useState(true);
  const [sheet, setSheet] = useState(false);
  const [more, setMore] = useState(false);
  useState(() => setTimeout(() => setLoading(false), 900));
  return (
    <section className="stack">
      <FadeSwap
        loading={loading}
        skeleton={
          <div className="card stack-sm">
            <Skeleton className="sk w60" /><Skeleton className="sk w40" /><Skeleton className="sk w80" />
          </div>
        }
      >
        <div className="card stack-sm">
          <strong>{order.customer}</strong>
          <span className="muted">ช่องทาง {order.channel}</span>
          <span className="big">฿{order.total.toLocaleString("th-TH")}</span>
        </div>
      </FadeSwap>
      <div className="card">
        <Pressable className="link" onClick={() => setMore((v) => !v)}>{more ? "ซ่อนรายละเอียด" : "ดูรายละเอียดเพิ่ม"}</Pressable>
        <Collapse open={more}>
          <p className="muted">ที่อยู่จัดส่ง 99/1 ถนนสุขุมวิท กรุงเทพฯ 10110 · ขนส่ง Flash · น้ำหนัก 1.2 กก.</p>
        </Collapse>
      </div>
      <div className="row-actions">
        <Pressable className="btn" onClick={() => setSheet(true)}>เปลี่ยนสถานะ</Pressable>
        <Pressable className="btn primary" onClick={onShip}>ส่งของแล้ว</Pressable>
      </div>
      <Sheet
        open={sheet}
        onOpenChange={setSheet}
        title="เปลี่ยนสถานะ"
        description="ปัดลงเพื่อปิดได้"
        footer={<Pressable className="btn primary grow" onClick={() => { setSheet(false); toast("บันทึกสถานะแล้ว"); }}>บันทึก</Pressable>}
      >
        <div className="stack-sm">
          {["รอชำระ", "กำลังเตรียม", "พร้อมส่ง", "ส่งแล้ว", "ยกเลิก"].map((s) => (
            <Pressable key={s} className="option">{s}</Pressable>
          ))}
          <input className="field" placeholder="หมายเหตุ (ลองพิมพ์ แผ่นจะหลบคีย์บอร์ด)" />
        </div>
      </Sheet>
    </section>
  );
}

function MoreScreen() {
  const reduced = usePrefersReducedMotion();
  const [dark, setDark] = useState(false);
  return (
    <section className="stack">
      <div className="card stack-sm">
        <strong>ลดการเคลื่อนไหว</strong>
        <span className="muted">ตอนนี้: {reduced ? "เปิด (เหลือแค่จางเข้า-ออก ไม่เลื่อน)" : "ปิด"}</span>
        <Pressable className="btn" onClick={() => setMotionPreference(reduced ? "system" : "reduce")}>
          {reduced ? "ปิดโหมดลดการเคลื่อนไหว" : "เปิดโหมดลดการเคลื่อนไหว"}
        </Pressable>
      </div>
      <div className="card stack-sm">
        <strong>ธีม</strong>
        <Pressable className="btn" onClick={() => { const d = !dark; setDark(d); document.documentElement.dataset.theme = d ? "dark" : "light"; }}>
          {dark ? "สลับเป็นธีมสว่าง" : "สลับเป็นธีมมืด"}
        </Pressable>
      </div>
      <div className="card stack-sm">
        <strong>Toast</strong>
        <div className="row-actions">
          <Pressable className="btn" onClick={() => toast.success("บันทึกแล้ว")}>สำเร็จ</Pressable>
          <Pressable className="btn" onClick={() => { haptic("error"); toast.error("ส่งไม่สำเร็จ ลองใหม่อีกครั้ง"); }}>ผิดพลาด</Pressable>
        </div>
      </div>
    </section>
  );
}

createRoot(document.getElementById("root")!).render(
  <MotionProvider>
    <App />
    <Toaster />
  </MotionProvider>,
);
