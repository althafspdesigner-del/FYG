import React from 'react';
import {AbsoluteFill, interpolate, Sequence, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {At, Background, Browser, Callout, Camera, Cursor, SafeArea, Sfx, Tag, Words, type CursorStep, type Shot} from '../../kit';
import {CLAMP, rise, SPRING, useExit} from '../../motion';
import {theme} from '../../theme';

// Product film: the real interface redrawn in code, a cursor that performs
// one task from start to finish, and a camera that goes where the eye should.
// Replace the App below with the user's actual screens (read their site, repo
// or screenshots first) — never demo an invented generic dashboard.

// Beats in frames (30 fps). Product films have no voice by default, so the
// timeline is written out here; keep every action at least 12 frames long.
const B = {
  intro: 0,
  ui: 50,
  moveToNew: 78,
  clickNew: 96,
  typing: 108,
  typed: 150,
  clickSend: 172,
  sent: 182,
  callout: 196,
  outro: 262,
  end: 330,
};

const ink = '#0E1320';
const soft = '#6A7385';
const hair = '#E6E9EF';

const Row: React.FC<{name: string; amount: string; status: 'Paid' | 'Sent' | 'Draft'; at?: number}> = ({name, amount, status, at}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = at === undefined ? 1 : spring({frame: frame - at, fps, config: SPRING.snappy});
  const tone = status === 'Paid' ? '#12A150' : status === 'Sent' ? '#2F6BFF' : soft;
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        height: 76 * p,
        opacity: p,
        overflow: 'hidden',
        borderBottom: `1px solid ${hair}`,
        fontFamily: theme.font.body,
        fontSize: 22,
        color: ink,
        backgroundColor: at === undefined ? 'transparent' : `rgba(47,107,255,${0.1 * (1 - interpolate(frame, [at + 20, at + 60], [0, 1], CLAMP))})`,
      }}
    >
      <div style={{flex: 2, paddingLeft: 28, fontWeight: 600}}>{name}</div>
      <div style={{flex: 1, fontVariantNumeric: 'tabular-nums'}}>{amount}</div>
      <div style={{flex: 1}}>
        <span style={{padding: '6px 14px', borderRadius: 999, fontSize: 18, fontWeight: 600, color: tone, backgroundColor: `${tone}1A`}}>{status}</span>
      </div>
    </div>
  );
};

const typed = (text: string, frame: number, from: number, to: number) =>
  text.slice(0, Math.round(interpolate(frame, [from, to], [0, text.length], CLAMP)));

const App: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const modal = spring({frame: frame - B.clickNew - 4, fps, config: SPRING.snappy}) - spring({frame: frame - B.sent, fps, config: SPRING.snappy});
  const pressed = frame >= B.clickSend && frame < B.clickSend + 6;
  const toast = spring({frame: frame - B.sent - 4, fps, config: SPRING.snappy});
  const client = typed('Harbor & Pine Studio', frame, B.typing, B.typing + 26);
  const amount = typed('$4,800.00', frame, B.typing + 28, B.typed);

  return (
    <div style={{position: 'absolute', inset: 0, backgroundColor: '#F7F8FA', display: 'flex', fontFamily: theme.font.body}}>
      <div style={{width: 230, backgroundColor: '#fff', borderRight: `1px solid ${hair}`, padding: '28px 20px', display: 'flex', flexDirection: 'column', gap: 8}}>
        <div style={{fontFamily: theme.font.display, fontWeight: 700, fontSize: 26, color: ink, marginBottom: 22}}>◆ Ledgerly</div>
        {['Invoices', 'Clients', 'Reports', 'Settings'].map((item, i) => (
          <div key={item} style={{padding: '12px 14px', borderRadius: 10, fontSize: 20, fontWeight: 600, color: i === 0 ? '#2F6BFF' : soft, backgroundColor: i === 0 ? '#2F6BFF14' : 'transparent'}}>
            {item}
          </div>
        ))}
      </div>
      <div style={{flex: 1, padding: '34px 40px', position: 'relative'}}>
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 26}}>
          <div style={{fontFamily: theme.font.display, fontWeight: 700, fontSize: 38, color: ink}}>Invoices</div>
          <div style={{padding: '14px 24px', borderRadius: 12, backgroundColor: '#2F6BFF', color: '#fff', fontWeight: 600, fontSize: 20, transform: `scale(${frame >= B.clickNew && frame < B.clickNew + 6 ? 0.95 : 1})`}}>
            + New invoice
          </div>
        </div>
        <div style={{backgroundColor: '#fff', borderRadius: 16, border: `1px solid ${hair}`, overflow: 'hidden'}}>
          <div style={{display: 'flex', height: 54, alignItems: 'center', fontSize: 17, fontWeight: 600, color: soft, borderBottom: `1px solid ${hair}`, textTransform: 'uppercase', letterSpacing: '0.06em'}}>
            <div style={{flex: 2, paddingLeft: 28}}>Client</div>
            <div style={{flex: 1}}>Amount</div>
            <div style={{flex: 1}}>Status</div>
          </div>
          {frame >= B.sent ? <Row name="Harbor & Pine Studio" amount="$4,800.00" status="Sent" at={B.sent} /> : null}
          <Row name="Northfield Bakery" amount="$1,250.00" status="Paid" />
          <Row name="Atlas Cycling Co." amount="$3,400.00" status="Paid" />
          <Row name="Juniper Dental" amount="$920.00" status="Draft" />
          <Row name="Okafor Architects" amount="$7,150.00" status="Sent" />
        </div>

        {modal > 0.01 ? (
          <div style={{position: 'absolute', inset: 0, backgroundColor: `rgba(14,19,32,${0.38 * modal})`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <div style={{width: 520, borderRadius: 20, backgroundColor: '#fff', padding: 34, boxShadow: '0 40px 90px rgba(14,19,32,0.35)', opacity: modal, transform: `translateY(${(1 - modal) * 30}px) scale(${0.96 + 0.04 * modal})`}}>
              <div style={{fontFamily: theme.font.display, fontWeight: 700, fontSize: 28, color: ink, marginBottom: 22}}>New invoice</div>
              {[
                ['Client', client, frame >= B.typing && frame < B.typing + 28],
                ['Amount', amount, frame >= B.typing + 28 && frame < B.typed + 6],
              ].map(([label, value, focus]) => (
                <div key={label as string} style={{marginBottom: 18}}>
                  <div style={{fontSize: 16, fontWeight: 600, color: soft, marginBottom: 8}}>{label}</div>
                  <div style={{height: 54, borderRadius: 12, border: `2px solid ${focus ? '#2F6BFF' : hair}`, display: 'flex', alignItems: 'center', padding: '0 16px', fontSize: 21, color: ink}}>
                    {value}
                    {focus && Math.floor(frame / 8) % 2 === 0 ? <span style={{width: 2, height: 26, backgroundColor: '#2F6BFF', marginLeft: 2}} /> : null}
                  </div>
                </div>
              ))}
              <div style={{marginTop: 8, height: 56, borderRadius: 12, backgroundColor: '#2F6BFF', color: '#fff', fontWeight: 600, fontSize: 21, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pressed ? 0.97 : 1})`}}>
                Send invoice
              </div>
            </div>
          </div>
        ) : null}

        <div style={{position: 'absolute', right: 40, bottom: 34, padding: '16px 22px', borderRadius: 14, backgroundColor: ink, color: '#fff', fontSize: 20, fontWeight: 600, opacity: toast * (1 - interpolate(frame, [B.outro - 30, B.outro - 16], [0, 1], CLAMP)), transform: `translateY(${(1 - toast) * 20}px)`}}>
          ✓ Invoice sent to Harbor &amp; Pine Studio
        </div>
      </div>
    </div>
  );
};

// World: the browser sits at (960, 540) and is 1400 × 820, so its content
// area starts at world (260, 186). Cursor and callouts use world coordinates.
const cursor: CursorStep[] = [
  {frame: B.ui + 10, x: 1180, y: 760},
  {frame: B.clickNew, x: 1560, y: 250, click: true},
  {frame: B.typing - 2, x: 1010, y: 513, click: true},
  {frame: B.typing + 30, x: 1010, y: 609, click: true},
  {frame: B.clickSend, x: 1075, y: 696, click: true},
  {frame: B.callout + 16, x: 1500, y: 720},
];

const shots: Shot[] = [
  {frame: 0, x: 960, y: 540, scale: 0.92},
  {frame: B.moveToNew, x: 1280, y: 360, scale: 1.4},
  {frame: B.clickNew + 6, x: 1075, y: 540, scale: 1.7},
  {frame: B.sent - 2, x: 980, y: 420, scale: 1.35},
  {frame: B.outro - 24, x: 960, y: 540, scale: 0.92},
];

export const ProductDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const ui = spring({frame: frame - B.ui + 14, fps, config: SPRING.heavy});
  const leave = interpolate(frame, [B.outro - 10, B.outro + 8], [0, 1], CLAMP);

  return (
    <AbsoluteFill>
      <Background variant="glow" accent="#2F6BFF" />

      <Sequence durationInFrames={B.ui + 4} name="Intro">
        <Intro />
      </Sequence>

      <AbsoluteFill style={{opacity: interpolate(ui, [0, 0.3], [0, 1], CLAMP) * (1 - leave), transform: `translateY(${(1 - ui) * 140 + leave * -60}px)`}}>
        <Camera shots={shots} creep={0.008} captions={false}>
          <At x={960} y={540}>
            <Browser url="app.ledgerly.com/invoices">
              <App />
            </Browser>
          </At>
          <Cursor steps={cursor} />
          {frame >= B.callout ? (
            <Callout x={575} y={384} delay={B.callout} side="above">
              Sent in 3 clicks
            </Callout>
          ) : null}
        </Camera>
      </AbsoluteFill>

      {/* Sound only on visible actions: the UI arriving, each click, the result. */}
      <Sfx name="whoosh" at={B.ui - 10} volume={0.35} />
      <Sfx name="click" at={B.clickNew} />
      <Sfx name="click" at={B.typing - 2} />
      <Sfx name="click" at={B.clickSend} />
      <Sfx name="pop" at={B.sent + 2} volume={0.45} />
      <Sfx name="thud" at={B.outro + 12} volume={0.4} />

      <Sequence from={B.outro} name="Outro">
        <SafeArea style={{alignItems: 'center', gap: 30}}>
          <Words text="Invoices out the door in seconds." highlight={['seconds']} size={96} align="center" delay={12} />
          <div style={{...rise(spring({frame: frame - B.outro - 30, fps, config: SPRING.snappy}), 30), padding: '22px 44px', borderRadius: 999, backgroundColor: theme.color.accent, color: theme.color.accentInk, fontFamily: theme.font.body, fontWeight: 600, fontSize: 40}}>
            ledgerly.com
          </div>
        </SafeArea>
      </Sequence>
    </AbsoluteFill>
  );
};

const Intro: React.FC = () => {
  const out = useExit(10);
  return (
    <SafeArea style={{alignItems: 'center', gap: 28, opacity: 1 - out, transform: `translateY(${out * -50}px)`}}>
      <Tag delay={-6}>Ledgerly</Tag>
      <Words text="Still chasing invoices by hand?" highlight={['hand']} size={104} align="center" delay={-4} />
    </SafeArea>
  );
};

export const PRODUCT_DEMO_FRAMES = B.end;
