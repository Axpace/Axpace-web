import {
  Caret,
  Check as KitCheck,
  Count,
  Meter,
  Prompt,
  Stage,
  Window,
  type Act,
} from "../kit";
import "./InstallTerminalStage.css";

type S = {
  step: 1 | 2 | 3;
  fill: boolean;
};

const initial: S = { step: 1, fill: false };
const POSTER: S = { step: 3, fill: true };

async function script(a: Act<S>) {
  await a.wait(320);
  a.mark("download");
  await a.set({ step: 1, fill: true });
  await a.wait(1050);

  a.mark("verified");
  await a.set({ step: 2, fill: true });
  await a.wait(520);

  a.mark("installed");
  await a.set({ step: 3, fill: true });
}

export function InstallTerminalStage({ version = "v0.1.0" }: { version?: string }) {
  const ver = version.startsWith("v") ? version : `v${version}`;

  return (
    <Stage<S>
      width={860}
      height={292}
      compact={{ below: 780, width: 358, height: 228 }}
      theme="light"
      play="once"
      initial={initial}
      poster={POSTER}
      script={script}
      className="axit"
    >
      {(s, _rect, layout) => {
        const compact = layout === "compact";

        return (
          <>
            <Window
              chrome="terminal"
              lights="grey"
              title={compact ? "zsh" : "axpace — zsh"}
              className="axit-win"
              body={{ "data-crop": "" }}
            >
              <div className="axit-term">
                <Prompt path="~">
                  {compact
                    ? "curl -fsSL axpace.app/install.sh | sh"
                    : "curl -fsSL https://axpace.app/install.sh | sh"}
                </Prompt>

                <div className="axit-line axit-dl" data-show="">
                  <span className="axit-dim">
                    {compact ? `Downloading ${ver}` : `Downloading axpace ${ver} (darwin/arm64)`}
                  </span>
                  <Meter className="axit-meter" value={s.fill ? 1 : 0} tone="accent" />
                  <span className="axit-size">
                    <Count
                      value={s.fill ? 6.5 : 0}
                      format={(n) => `${n.toFixed(1)} MB`}
                      duration={900}
                    />
                  </span>
                </div>

                <div className="axit-line" data-show={s.step >= 2 || undefined}>
                  <span className="axit-mark axit-ok">✓</span>
                  <span>
                    Verified sha256{" "}
                    <span className="axit-dim">
                      {compact ? "checksums.txt" : "1e2f9bc1… · checksums.txt"}
                    </span>
                  </span>
                </div>

                <div className="axit-line" data-show={s.step >= 3 || undefined}>
                  <span className="axit-mark axit-ok">✓</span>
                  <span>
                    Installed{" "}
                    <span className="axit-hi">/usr/local/bin/axpace</span>
                  </span>
                </div>

                <div className="axit-line axit-ver" data-show={s.step >= 3 || undefined}>
                  <span className="axit-mark" />
                  <span className="axit-dim">axpace {ver} (darwin/arm64)</span>
                </div>

                <Prompt
                  path="~"
                  className="axit-line axit-done-prompt"
                  data-show={s.step >= 3 || undefined}
                >
                  <Caret />
                </Prompt>
              </div>
            </Window>

            {!compact && (
              <aside className="axit-sat">
                <div className="axit-sat__head">
                  <span className="axit-sat__title">Release integrity</span>
                  <KitCheck
                    size={15}
                    pending={s.step === 1}
                    on={s.step >= 2}
                  />
                </div>

                <div className="axit-sat__rows">
                  <div className="axit-sat__row">
                    <span className="axit-sat__key">SHA-256</span>
                    <span className="axit-sat__val axit-sat__state">
                      <span className="axit-sat__word" data-on={s.step === 1 || undefined}>
                        Checking
                      </span>
                      <span
                        className="axit-sat__word axit-sat__val--ok"
                        data-on={s.step >= 2 || undefined}
                      >
                        Verified
                      </span>
                    </span>
                  </div>

                  <div className="axit-sat__row">
                    <span className="axit-sat__key">Binary</span>
                    <span className="axit-sat__val">
                      {ver} · 6.5 MB
                    </span>
                  </div>
                </div>
              </aside>
            )}
          </>
        );
      }}
    </Stage>
  );
}
