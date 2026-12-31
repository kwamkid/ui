import { useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  AccordionItem, Checkbox, Collapse, CountBadge, CountUp, FadeSwap, NAV_BACK, NAV_FORWARD, PageTransition,
  Pressable, Progress, ProgressRing, RadioGroup, Reveal, SegmentedControl, Skeleton, Spinner, SuccessCheck,
  SwipeConfirm, Switch, SwitchRow, TabIndicator, confetti, haptic, navigateWithTransition, setMotionPreference,
  successCheck, usePrefersReducedMotion, useReplay, useShake,
} from "../src/motion";
import { Menu, Popover, SideDrawer, Tooltip, TooltipProvider } from "../src/motion/overlay";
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
  { key: "more", label: "ชุด UI" },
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
        ) : tab === "chat" ? (
          <PageTransition key="chat"><ChatScreen /></PageTransition>
        ) : tab === "ship" ? (
          <PageTransition key="ship"><ShipScreen /></PageTransition>
        ) : (
          <PageTransition key="pc"><PcScreen /></PageTransition>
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
  const [picker, setPicker] = useState(false);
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
          <Pressable className="link" onClick={() => setPicker(true)}>เลือกขนส่ง (แผ่นซ้อน)</Pressable>
        </div>
        <Sheet open={picker} onOpenChange={setPicker} ariaLabel="เลือกขนส่ง" showClose={false}>
          <div className="stack-sm">
            {["Flash", "Kerry", "ไปรษณีย์ไทย"].map((s) => (
              <Pressable key={s} className="option" onClick={() => setPicker(false)}>{s}</Pressable>
            ))}
          </div>
        </Sheet>
      </Sheet>
    </section>
  );
}

function ChatScreen() {
  const [waiting, setWaiting] = useState(3);
  const bell = useReplay(waiting, "m-bell");
  return (
    <section className="stack">
      <div className="card row-between">
        <div className="row-gap">
          <svg className={`bell ${bell}`} width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /></svg>
          <strong>รอตอบ</strong>
          <CountBadge count={waiting} />
        </div>
        <Pressable className="btn small" onClick={() => setWaiting((n) => n + 1)}>มีแชทใหม่เข้า</Pressable>
      </div>
      {["คุณนิด", "คุณบี", "ร้านใจดี"].map((n, i) => (
        <Reveal key={n} index={i} className="card row-between">
          <div className="order-main"><strong>{n}</strong><span className="muted">สนใจสินค้าตัวนี้ค่ะ ยังมีของไหม</span></div>
          <Menu
            trigger={<button className="icon-btn" aria-label="เพิ่มเติม">⋯</button>}
            items={[
              { label: "ตอบด้วยข้อความสำเร็จรูป", onSelect: () => toast("เลือกข้อความแล้ว") },
              { label: "เปิดบิลจากแชทนี้", onSelect: () => toast("เปิดบิลแล้ว") },
              "separator",
              { label: "ซ่อนแชท", danger: true, onSelect: () => toast("ซ่อนแล้ว") },
            ]}
          />
        </Reveal>
      ))}
      <div className="card row-gap">
        <Popover trigger={<button className="btn">ดูข้อมูลลูกค้า</button>}>
          <strong>คุณนิด</strong>
          <p className="muted" style={{ margin: "4px 0 0" }}>ซื้อแล้ว 4 ครั้ง · ยอดรวม ฿8,420</p>
        </Popover>
        <Tooltip content="วางเมาส์ค้างเพื่อดูคำอธิบาย (คอม)">
          <button className="btn">ชี้เพื่อดู tooltip</button>
        </Tooltip>
      </div>
    </section>
  );
}

function ShipScreen() {
  const items = ["SO-1101 · Flash", "SO-1102 · Kerry", "SO-1103 · Flash", "SO-1104 · ไปรษณีย์"];
  const [sel, setSel] = useState<string[]>([]);
  const [carrier, setCarrier] = useState<"all" | "flash" | "kerry">("all");
  const [printing, setPrinting] = useState<number | null>(null);
  const all = sel.length === items.length;
  const print = () => {
    setPrinting(0);
    let p = 0;
    const id = setInterval(() => {
      p += 20;
      setPrinting(p);
      if (p >= 100) { clearInterval(id); setTimeout(() => { setPrinting(null); toast.success(`ปริ้นใบปะหน้า ${sel.length} ใบแล้ว`); }, 300); }
    }, 250);
  };
  return (
    <section className="stack">
      <SegmentedControl
        fullWidth
        value={carrier}
        onValueChange={setCarrier}
        options={[{ value: "all", label: "ทั้งหมด" }, { value: "flash", label: "Flash" }, { value: "kerry", label: "Kerry" }]}
      />
      <div className="card stack-sm">
        <Checkbox
          checked={all}
          indeterminate={sel.length > 0 && !all}
          onCheckedChange={(c) => setSel(c ? items : [])}
          label={<strong>เลือกทั้งหมด ({sel.length}/{items.length})</strong>}
        />
        {items.map((it) => (
          <Checkbox key={it} checked={sel.includes(it)} onCheckedChange={(c) => setSel((s) => (c ? [...s, it] : s.filter((x) => x !== it)))} label={it} />
        ))}
      </div>
      {printing != null ? (
        <div className="card stack-sm"><span className="muted">กำลังสร้างใบปะหน้า… {printing}%</span><Progress value={printing} /></div>
      ) : (
        <Pressable className="btn primary" disabled={!sel.length} onClick={print}>ปริ้นใบปะหน้า ({sel.length})</Pressable>
      )}
      <div className="card stack-sm"><span className="muted">กำลังซิงค์ออเดอร์จาก Shopee</span><Progress /></div>
    </section>
  );
}

function PcScreen() {
  const [sales, setSales] = useState(18450);
  const [saved, setSaved] = useState(false);
  return (
    <section className="stack">
      <div className="card row-between">
        <div className="stack-sm">
          <span className="muted">ยอดขายวันนี้</span>
          <span className="big">฿<CountUp value={sales} /></span>
        </div>
        <ProgressRing value={sales / 30000} size={72} label="ถึงเป้า"><span>{Math.round((sales / 30000) * 100)}%</span></ProgressRing>
      </div>
      <Pressable className="btn" onClick={() => setSales((s) => s + 1290)}>+ คีย์ขาย ฿1,290</Pressable>
      {saved ? (
        <Reveal variant="pop" className="card center stack-sm" style={{ alignItems: "center" }}>
          <SuccessCheck />
          <strong>บันทึกยอดขายวันนี้แล้ว</strong>
          <Pressable className="btn" onClick={() => setSaved(false)}>ขายต่อ</Pressable>
        </Reveal>
      ) : (
        <SwipeConfirm label="ปัดเพื่อปิดยอดวันนี้" onConfirm={() => { successCheck(); setTimeout(() => setSaved(true), 600); }} />
      )}
    </section>
  );
}

function MoreScreen() {
  const reduced = usePrefersReducedMotion();
  const [dark, setDark] = useState(false);
  const [notify, setNotify] = useState(true);
  const [sound, setSound] = useState(false);
  const [round, setRound] = useState<"day" | "week" | "month">("day");
  const [pay, setPay] = useState<"cash" | "transfer" | "card">("cash");
  const [drawer, setDrawer] = useState(false);
  const [code, setCode] = useState("");
  const [shakeCls, shake] = useShake();
  return (
    <section className="stack">
      <div className="card stack-sm">
        <strong>สวิตช์</strong>
        <SwitchRow label="แจ้งเตือนออเดอร์ใหม่" description="เด้งที่มือถือทุกครั้งที่มีออเดอร์" checked={notify} onCheckedChange={setNotify} />
        <SwitchRow label="เสียงตอนสแกน" checked={sound} onCheckedChange={setSound} />
        <div className="row-gap"><Switch size="sm" checked={sound} onCheckedChange={setSound} label="ขนาดเล็ก" /><span className="muted">ขนาดเล็ก</span><Switch checked disabled onCheckedChange={() => {}} label="ปิดใช้" /><span className="muted">ปิดใช้</span></div>
      </div>
      <div className="card stack-sm">
        <strong>เลือกช่วง (Segmented)</strong>
        <SegmentedControl value={round} onValueChange={setRound} options={[{ value: "day", label: "วันนี้" }, { value: "week", label: "สัปดาห์" }, { value: "month", label: "เดือน" }]} />
        <strong>ช่องทางชำระ (Radio)</strong>
        <RadioGroup value={pay} onValueChange={setPay} options={[{ value: "cash", label: "เงินสด" }, { value: "transfer", label: "โอน" }, { value: "card", label: "บัตร" }]} />
      </div>
      <div className="card">
        <AccordionItem title={<strong>ที่อยู่จัดส่ง</strong>}><p className="muted">99/1 ถนนสุขุมวิท กรุงเทพฯ 10110</p></AccordionItem>
        <AccordionItem title={<strong>หมายเหตุ</strong>}><p className="muted">ห่อของขวัญ แนบการ์ด</p></AccordionItem>
      </div>
      <div className="card stack-sm">
        <strong>กรอกผิดแล้วสั่น</strong>
        <div className="row-gap">
          <input className={`field grow ${shakeCls}`} placeholder="รหัสส่วนลด (ลองพิมพ์อะไรก็ได้)" value={code} onChange={(e) => setCode(e.target.value)} />
          <Pressable className="btn" onClick={() => (code === "AOO" ? toast.success("ใช้โค้ดได้") : shake())}>ใช้</Pressable>
        </div>
      </div>
      <div className="card stack-sm">
        <strong>อื่น ๆ</strong>
        <div className="row-gap">
          <Pressable className="btn" onClick={() => confetti()}>พลุ (อนุมัติแล้ว)</Pressable>
          <Pressable className="btn" onClick={() => successCheck()}>เช็คถูกกลางจอ</Pressable>
          <Pressable className="btn m-pulse" onClick={() => toast("ถึงเวลาเช็คอิน")}>ปุ่มหายใจ</Pressable>
          <Pressable className="btn" onClick={() => setDrawer(true)}>เมนูข้าง</Pressable>
          <Spinner />
        </div>
      </div>
      <SideDrawer open={drawer} onOpenChange={setDrawer}>
        <div className="stack-sm" style={{ padding: 16 }}>
          <strong>เมนูทั้งหมด</strong>
          {["ลูกค้า", "สินค้า", "สต็อก", "รายงาน", "ตั้งค่า"].map((m) => <Pressable key={m} className="option">{m}</Pressable>)}
          <span className="muted">ปัดไปทางซ้ายเพื่อปิด</span>
        </div>
      </SideDrawer>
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
    <TooltipProvider>
      <App />
      <Toaster />
    </TooltipProvider>
  </MotionProvider>,
);
