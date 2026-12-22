import {
  Badge,
  Bar,
  LockScreen,
  Notification,
  Phone,
  Stage,
  WALLPAPER,
  Window,
} from "../kit";
import "./DevicePairStage.css";

const SPACES = [
  { name: "code-review", price: "15 cr", live: true },
  { name: "security-audit", price: "20 cr", live: true },
  { name: "doc-sync", price: "10 cr", live: false },
];

export function DevicePairStage() {
  return (
    <Stage
      width={580}
      height={380}
      compact={{ below: 520, width: 358, height: 400 }}
      theme="light"
      initial={{}}
      className="axdp"
    >
      {(_s, _rect, layout) => {
        const compact = layout === "compact";
        const visibleSpaces = compact ? SPACES.slice(0, 2) : SPACES;
        return (
          <>
            <Window url="axpace.app/dashboard/spaces" className="axdp-win">
              <div className="axdp-body">
                <div className="axdp-head">
                  <span className="axdp-title">Published Spaces</span>
                </div>
                <div className="axdp-list">
                  {visibleSpaces.map((sp) => (
                    <div key={sp.name} className="axdp-row">
                      <div className="axdp-lines">
                        <div className="axdp-name">{sp.name}</div>
                        <div className="axdp-meta">{sp.price} / task</div>
                      </div>
                      <Badge tone={sp.live ? "success" : "neutral"}>
                        {sp.live ? "Online" : "Local"}
                      </Badge>
                    </div>
                  ))}
                  {(compact ? [118] : [118, 92, 134]).map((w, i) => (
                    <div key={i} className="axdp-row">
                      <div style={{ display: "grid", gap: 6 }}>
                        <Bar w={w} h={7} tone={2} />
                        <Bar w={64} h={5} tone={1} />
                      </div>
                      <Bar w={46} h={18} r={9} tone={1} />
                    </div>
                  ))}
                </div>
              </div>
            </Window>

            <Phone
              width={compact ? 296 : 220}
              frame="pro"
              dark
              wallpaper={WALLPAPER}
              className="axdp-phone"
            >
              <LockScreen size="satellite" stack="top" clock={!compact}>
                <Notification
                  icon={<img src="/favicon.svg" alt="" />}
                  title="Task settled"
                  body="+15 cr from code-review"
                  time={compact ? "" : "now"}
                />
              </LockScreen>
            </Phone>
          </>
        );
      }}
    </Stage>
  );
}
