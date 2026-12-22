export type RunnerCategory = "coding-cli" | "remote" | "automation";

export interface RunnerSpec {
  id: string;
  name: string;
  flag: string;
  category: RunnerCategory;
  execution: string;
  descriptionEn: string;
  descriptionKo: string;
}

export const RUNNERS: RunnerSpec[] = [
  {
    id: "claude",
    name: "Claude Code",
    flag: "claude",
    category: "coding-cli",
    execution: "Native CLI session",
    descriptionEn:
      "Runs Anthropic Claude Code directly inside the Space working directory with full repo context.",
    descriptionKo:
      "Space 작업 디렉터리 내부에서 Anthropic Claude Code를 직접 실행해 저장소 문맥을 유지합니다.",
  },
  {
    id: "codex",
    name: "OpenAI Codex",
    flag: "codex",
    category: "coding-cli",
    execution: "Native CLI session",
    descriptionEn:
      "Executes Codex CLI tasks scoped to the Space cwd for diffs, tests, and implementation work.",
    descriptionKo:
      "Space cwd 범위 내에서 Codex CLI를 실행해 코드 수정, 테스트, 패치 생성을 수행합니다.",
  },
  {
    id: "agy",
    name: "Antigravity (agy)",
    flag: "agy",
    category: "coding-cli",
    execution: "Native CLI session",
    descriptionEn:
      "Invokes the Antigravity CLI agent inside a bound Space for multi-step coding and inspection.",
    descriptionKo:
      "바인딩된 Space 안에서 Antigravity CLI 에이전트를 호출해 다단계 코딩과 분석을 처리합니다.",
  },
  {
    id: "gemini",
    name: "Gemini CLI",
    flag: "gemini",
    category: "coding-cli",
    execution: "Native CLI session",
    descriptionEn:
      "Runs Google Gemini CLI sessions for wide-context architecture analysis and repository audits.",
    descriptionKo:
      "넓은 컨텍스트 기반 아키텍처 분석 및 저장소 감사를 위해 Google Gemini CLI를 실행합니다.",
  },
  {
    id: "opencode",
    name: "OpenCode",
    flag: "opencode",
    category: "coding-cli",
    execution: "Native CLI session",
    descriptionEn:
      "Dispatches tasks to OpenCode terminal sessions using local model or provider configurations.",
    descriptionKo:
      "로컬 모델이나 프로바이더 설정을 사용하는 OpenCode 터미널 세션으로 작업을 전달합니다.",
  },
  {
    id: "cursor",
    name: "Cursor CLI",
    flag: "cursor",
    category: "coding-cli",
    execution: "Native CLI session",
    descriptionEn:
      "Connects Cursor CLI agent execution into A2A task streams while respecting Space boundaries.",
    descriptionKo:
      "Space 경계를 유지한 채 Cursor CLI 에이전트 실행 결과를 A2A 작업 스트림으로 연결합니다.",
  },
  {
    id: "goose",
    name: "Goose",
    flag: "goose",
    category: "coding-cli",
    execution: "Native CLI session",
    descriptionEn:
      "Runs Block Goose CLI toolkits inside a Space for automated builds, checks, and dev workflows.",
    descriptionKo:
      "자동화된 빌드, 점검, 개발 워크플로를 위해 Space 내부에서 Goose CLI를 실행합니다.",
  },
  {
    id: "aider",
    name: "Aider",
    flag: "aider",
    category: "coding-cli",
    execution: "Native CLI session",
    descriptionEn:
      "Executes Aider git-aware edits inside the target directory and returns structured summaries.",
    descriptionKo:
      "대상 디렉터리에서 Git 기반 Aider 편집을 실행하고 구조화된 요약을 반환합니다.",
  },
  {
    id: "remote-a2a",
    name: "Remote A2A",
    flag: "remote-a2a",
    category: "remote",
    execution: "A2A v1.0 HTTP/JSON-RPC",
    descriptionEn:
      "Routes tasks from a local Space alias to any remote A2A Protocol v1.0 Agent Card endpoint.",
    descriptionKo:
      "로컬 Space 별칭으로 전달된 작업을 원격 A2A Protocol v1.0 Agent Card 엔드포인트로 라우팅합니다.",
  },
  {
    id: "remote-bridge",
    name: "Remote Bridge",
    flag: "remote-bridge",
    category: "remote",
    execution: "Federated relay",
    descriptionEn:
      "Bridges private or NAT-isolated worker hubs into a reachable A2A hub topology.",
    descriptionKo:
      "사설망이나 NAT 뒤에 있는 워커 허브를 접근 가능한 A2A 허브 토폴로지로 중계합니다.",
  },
  {
    id: "mailbox",
    name: "Mailbox",
    flag: "mailbox",
    category: "remote",
    execution: "Queued inbox",
    descriptionEn:
      "Persists incoming A2A tasks in an asynchronous mailbox queue for deferred agent or team pickup.",
    descriptionKo:
      "수신된 A2A 작업을 비동기 메일박스 큐에 저장해 에이전트나 팀이 순차적으로 처리하게 합니다.",
  },
  {
    id: "exec",
    name: "Exec",
    flag: "exec",
    category: "automation",
    execution: "Subprocess command",
    descriptionEn:
      "Exposes deterministic shell commands, linters, or test suites as an A2A-addressable Space.",
    descriptionKo:
      "결정적인 셸 명령어, 린터, 테스트 스위트를 A2A로 호출 가능한 Space로 노출합니다.",
  },
  {
    id: "custom-yaml",
    name: "Custom YAML",
    flag: "custom.yaml",
    category: "automation",
    execution: "Declarative adapter",
    descriptionEn:
      "Defines custom CLI flags, environment variables, and prompt piping templates in YAML.",
    descriptionKo:
      "YAML 선언만으로 사용자 정의 CLI 플래그, 환경변수, 프롬프트 전달 방식을 구성합니다.",
  },
  {
    id: "human",
    name: "Human",
    flag: "human",
    category: "automation",
    execution: "Interactive gate",
    descriptionEn:
      "Routes A2A requests to a human operator inbox for explicit review, approval, or manual reply.",
    descriptionKo:
      "명시적 검토, 승인 또는 수동 응답이 필요한 작업을 사람 운영자 수신함으로 전달합니다.",
  },
  {
    id: "echo",
    name: "Echo",
    flag: "echo",
    category: "automation",
    execution: "Built-in diagnostic",
    descriptionEn:
      "Zero-dependency loopback runner for verifying Space wiring, A2A payloads, and latency.",
    descriptionKo:
      "Space 연결 상태, A2A 페이로드, 지연 시간을 검증하기 위한 무의존성 루프백 러너입니다.",
  },
];
