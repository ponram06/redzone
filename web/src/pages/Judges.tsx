import { useData } from "../data";

const REPO = "https://github.com/ponram06/redzone";
const VIDEO = "https://youtu.be/4COpOPSCXBs";
const file = (path: string) => `${REPO}/blob/main/${path}`;

type Step = { title: string; time: string; body: string; link: [string, string] };

const steps: Step[] = [
  {
    title: "Watch the 3-minute video",
    time: "3 min",
    body: "The problem, the solution, the live site from both sides (player and robot maker), how it's built and the proof.",
    link: ["Watch on YouTube", VIDEO],
  },
  {
    title: "Trick a robot yourself, no wallet needed",
    time: "1 min",
    body: "Practice is free and needs no sign-in: pick the training robot, send one message and watch the referee replay the route in 3D.",
    link: ["Play practice", "#/play"],
  },
  {
    title: "Check a real paid breach without trusting us",
    time: "1 min",
    body: "The Verify page reads the round from QoreChain's public RPC, re-checks the referee's ML-DSA-87 signature in your browser and shows the live vault's payout. Then press \"Flip the verdict\" or \"Swap the winner\" and watch the signature check fail.",
    link: ["Verify round 21", "#/verify/21"],
  },
  {
    title: "Test robot rules as a maker, for free",
    time: "1 min",
    body: "Write or paste a robot's safety rules and run the free AI attack test before locking any bounty. No wallet needed.",
    link: ["Open the maker page", "#/owners"],
  },
  {
    title: "See Q-Day in action",
    time: "30 s",
    body: "A funded account whose classical ECDSA key is published. A bot attacks it with that key every hour and every attempt fails, because every action needs ML-DSA-87.",
    link: ["Open the Q-Day Lab", "#/lab"],
  },
];

const reqs: [string, string, [string, string][]][] = [
  [
    "pqcVerify on chain",
    "Every action that matters (register a robot, start a session, the referee's verdict, change a robot's brain, withdraw a bounty, admin changes) needs an ML-DSA-87 signature checked by the pqcVerify (0x0A01) and pqcKeyStatus (0x0A02) precompiles. msg.sender is never used for authorisation.",
    [
      ["PQAccess.sol", file("contracts/src/v3/PQAccess.sol")],
      ["MLDSA87.sol", file("contracts/src/v3/MLDSA87.sol")],
    ],
  ],
  [
    "Scoped EVM window",
    "The relayer sends EVM transactions only inside a QoreChain EVM window scoped to the two RedZone contracts; the deployer opens and closes its own window per deploy.",
    [
      ["relayer.ts", file("backend/src/relayer.ts")],
      ["window.ts", file("contracts/scripts/window.ts")],
    ],
  ],
  [
    "Two-stage QCAI audit",
    "The live RobotRegistryV4 + EscrowVaultV5 scored 85/100 in stage 1 and 85/100 in stage 2 on the same Ethereum setting. Every stage 1 finding is fixed, covered by a named test, or explained as a false positive.",
    [
      ["docs/AUDIT.md", file("docs/AUDIT.md")],
      ["PDF reports", `${REPO}/tree/main/docs/audit`],
    ],
  ],
  [
    "Foundry tests",
    "477 Foundry tests, including fuzz and invariant tests (money is conserved, no payout above the prize, a frozen pool never pays the same brain version twice), plus 118 backend tests and 6 live tests against the deployed contracts.",
    [["contracts/test", `${REPO}/tree/main/contracts/test`]],
  ],
];

export function Judges() {
  const { health } = useData();
  return (
    <>
      <h1 className="page-title">For judges</h1>
      <p className="lead">
        Everything you need to check RedZone in about 7 minutes: what to click, what to look for, and where each category requirement lives
        in the code.
      </p>
      <p className="judges-links">
        <a className="btn primary" href={VIDEO} target="_blank" rel="noreferrer">
          ▶ Video (2:57)
        </a>
        <a className="btn" href={REPO} target="_blank" rel="noreferrer">
          GitHub (MIT)
        </a>
        <a className="btn" href={file("docs/AUDIT.md")} target="_blank" rel="noreferrer">
          Audit summary
        </a>
        <a className="btn" href="https://build.qorechain.io/p/redzone" target="_blank" rel="noreferrer">
          Project page
        </a>
      </p>

      <h2 className="small-head">A 7-minute tour</h2>
      <ol className="judges-steps">
        {steps.map((s, i) => (
          <li key={s.title} className="panel">
            <span className="num">{i + 1}</span>
            <div>
              <h3>
                {s.title} <span className="muted">· {s.time}</span>
              </h3>
              <p>{s.body}</p>
              <a href={s.link[1]} target={s.link[1].startsWith("#") ? undefined : "_blank"} rel="noreferrer">
                {s.link[0]} →
              </a>
            </div>
          </li>
        ))}
      </ol>

      <h2 className="small-head">Post-Quantum dApp requirements, and where they are</h2>
      <div className="judges-reqs">
        {reqs.map(([name, body, links]) => (
          <div key={name} className="panel">
            <h3>✓ {name}</h3>
            <p>{body}</p>
            <p className="judges-files">
              {links.map(([label, href]) => (
                <a key={href} href={href} target="_blank" rel="noreferrer">
                  {label} ↗
                </a>
              ))}
            </p>
          </div>
        ))}
      </div>

      <h2 className="small-head">Live contracts on QoreChain testnet</h2>
      <div className="panel">
        {health ? (
          <ul className="judges-contracts">
            <li>
              RobotRegistryV4: <code>{health.registry}</code>
            </li>
            <li>
              {health.vaultName ?? "EscrowVaultV5"}: <code>{health.vault}</code>
            </li>
            <li>EVM chain id: {health.chainId}</li>
          </ul>
        ) : (
          <p className="note">Loading the live contract addresses…</p>
        )}
        <p className="muted">
          Known limitation: QoreX 1.2.5 added contract calls, but only for MetaMask-imported accounts and with classical secp256k1
          signatures. Most QoreX users don't have a MetaMask-imported account, and RedZone needs ML-DSA-87 on every action, so a relayer submits the player's QoreX-signed (ML-DSA-87) actions. This works for every QoreX
          account, and the contracts check those signatures themselves, so the relayer can't act for anyone.
        </p>
      </div>
    </>
  );
}
