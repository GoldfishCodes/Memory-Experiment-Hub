import { useState, useEffect, useRef, useCallback } from "react";
import "./index.css";

type Screen = 1 | 2 | 3 | 4 | 5 | 6;

type Technique =
  | "Intentional (Control)"
  | "Counting (Structural)"
  | "Rhyming (Phonemic)"
  | "Adjective (Semantic)"
  | "Imagery (Dual-Coding)";

const AGE_GROUPS = ["18–35", "45–70"] as const;
type AgeGroup = (typeof AGE_GROUPS)[number];

const TECHNIQUES: Technique[] = [
  "Intentional (Control)",
  "Counting (Structural)",
  "Rhyming (Phonemic)",
  "Adjective (Semantic)",
  "Imagery (Dual-Coding)",
];

const INSTRUCTIONS: Record<Technique, string> = {
  "Intentional (Control)":
    "Read the story naturally. Your goal is to remember as much information as possible for a quiz.",
  "Counting (Structural)":
    "As you read, you must actively count the letters of the characters' names and key nouns.",
  "Rhyming (Phonemic)":
    "As you read, you must actively think of a word that rhymes with every character's name and key noun.",
  "Adjective (Semantic)":
    "As you read, you must actively think of a descriptive adjective for the characters and objects mentioned.",
  "Imagery (Dual-Coding)":
    "As you read, pause frequently to form a vivid, detailed mental picture of the scenes, colors, and actions described.",
};

const PASSAGE = `Ever since Sentila became old enough to accompany her mother to the fields and forests, she began to dream of becoming a pot maker like her mother and grandmother. However Arenla, her mother, wanted her to become a weaver. On days when she managed to stay at home while her parents went to the fields, Sentila approached expert potters to learn the skill. They were at first amused by the little girl's insistence as they thought that she would soon outgrow her childish passion for the craft. Sentila did not disclose her fascination with pot making at home as she had overheard a conversation between her parents one night. Her mother was complaining about Sentila's indifference to weaving. She said, "I shall not teach her pot making as it has brought no joy to me and only a pittance for my troubles. The riverbank, where the grey and red clay required for making pots is found, is sixteen kilometres from here. I need to climb down a sheer drop to the riverbank and my back aches from carrying the heavy load uphill all the way to the village. Pounding the stubborn clay inside bamboo cylinders to soften it, is also tedious. So many times, I've dropped the mould out of sheer exhaustion and have had to start all over again."`;

interface Question {
  text: string;
  options: string[];
  correct: number;
}

const QUESTIONS: Question[] = [
  {
    text: "Where did the main character accompany her mother?",
    options: [
      "To the Fields and Forests",
      "To the Riverbank to collect clay",
      "To expert potters to exchange tricks",
      "To the village council to express their troubles",
      "None of the above",
    ],
    correct: 0,
  },
  {
    text: "What is the main character's name?",
    options: ["Seira", "Arenla", "Sentila", "Alena", "None of the above"],
    correct: 2,
  },
  {
    text: "The riverbank was ___ kms away from the main character's house.",
    options: ["13", "14", "15", "16", "None of the above"],
    correct: 3,
  },
  {
    text: "What kind of clay can be found on the riverbank?",
    options: ["Kaolin clay", "Red clay", "Grey clay", "A and C", "B and C"],
    correct: 4,
  },
  {
    text: "Between whom had the main character overheard a conversation one night?",
    options: [
      "Her grandmother and mother",
      "Her parents",
      "Her neighbors",
      "The village council and her father",
      "None of the above",
    ],
    correct: 1,
  },
  {
    text: "In/through what was the clay pounded?",
    options: [
      "Stone Metates",
      "Large wooden mortar and pestle",
      "Heavy Wooden Mallets",
      "Bamboo cylinders",
      "None of the above",
    ],
    correct: 3,
  },
  {
    text: "What did the main character's mother want her to become?",
    options: [
      "A pot maker",
      "A potter",
      "An artisan",
      "A knitter",
      "None of the above",
    ],
    correct: 4,
  },
  {
    text: "Who in the main character's family was a pot maker?",
    options: [
      "Her father and mother",
      "Her mother and aunt",
      "Her grandmother and mother",
      "Her father and grandfather",
    ],
    correct: 2,
  },
  {
    text: "Why did the main character's mother drop the mould of clay?",
    options: [
      "Because of sheer exhaustion",
      "Because there were impurities in the clay",
      "Because it was getting late",
      "Because the clay would make a mess",
    ],
    correct: 0,
  },
  {
    text: "Who did the main character approach to learn pot making?",
    options: [
      "Her grandmother",
      "Expert pot makers",
      "Her mother",
      "Her father",
    ],
    correct: 1,
  },
];

const TIMER_DURATION = 120;

const SCRATCHPAD_TECHNIQUES: Technique[] = [
  "Counting (Structural)",
  "Rhyming (Phonemic)",
  "Adjective (Semantic)",
];

const ADMIN_PASSWORD = "Admin_School@289";
const STORAGE_KEY = "memory_experiment_sessions";

function loadStoredSessions(): StoredSession[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as StoredSession[]) : [];
  } catch {
    return [];
  }
}

function persistSessions(sessions: StoredSession[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
  } catch {}
}

// Comprehensive list of valid animals and birds (lowercase)
const VALID_ANIMALS = new Set([
  // Mammals
  "dog","cat","lion","tiger","elephant","giraffe","zebra","horse","cow","pig",
  "sheep","goat","rabbit","mouse","rat","hamster","guinea pig","squirrel","chipmunk",
  "beaver","otter","mink","weasel","ferret","badger","skunk","raccoon","fox",
  "wolf","coyote","bear","polar bear","grizzly bear","black bear","panda",
  "koala","kangaroo","wallaby","wombat","platypus","echidna","possum","opossum",
  "sloth","anteater","armadillo","hedgehog","mole","bat","dolphin","whale",
  "blue whale","humpback whale","killer whale","orca","porpoise","seal","sea lion",
  "walrus","manatee","dugong","narwhal","beluga","sperm whale","shark","great white shark",
  "leopard","cheetah","jaguar","cougar","puma","mountain lion","lynx","bobcat",
  "ocelot","serval","caracal","hyena","meerkat","mongoose","monkey","baboon",
  "gorilla","chimpanzee","orangutan","gibbon","lemur","capuchin","marmoset",
  "macaque","mandrill","howler monkey","spider monkey","proboscis monkey",
  "rhinoceros","rhino","hippopotamus","hippo","moose","elk","deer","reindeer",
  "caribou","antelope","gazelle","wildebeest","bison","buffalo","yak","llama",
  "alpaca","camel","dromedary","donkey","mule","pony","zebra","tapir",
  "boar","wild boar","warthog","porcupine","capybara","marmot","prairie dog",
  "groundhog","gopher","vole","shrew","aardvark","pangolin","snow leopard",
  "jaguar","clouded leopard","fishing cat",
  // Birds
  "eagle","hawk","falcon","owl","parrot","peacock","flamingo","penguin","ostrich",
  "emu","kiwi","albatross","pelican","heron","stork","crane","swan","duck","goose",
  "seagull","gull","pigeon","dove","crow","raven","magpie","jay","robin","sparrow",
  "finch","canary","budgerigar","budgie","cockatoo","macaw","toucan","woodpecker",
  "kingfisher","hummingbird","swallow","swift","martin","wren","thrush","blackbird",
  "starling","mynah","myna","nightingale","warbler","lark","bunting","cardinal",
  "bluebird","chickadee","titmouse","nuthatch","creeper","dipper","mockingbird",
  "catbird","thrasher","waxwing","pheasant","quail","partridge","turkey","grouse",
  "guinea fowl","roadrunner","cuckoo","hornbill","puffin","gannet","cormorant",
  "frigate bird","booby","tropicbird","skua","tern","plover","sandpiper","snipe",
  "curlew","lapwing","avocet","oystercatcher","ibis","spoonbill","egret","bittern",
  "vulture","condor","kite","harrier","osprey","secretary bird","shoebill",
  "cassowary","rhea","sunbird","bee-eater","roller","hoopoe","trogon","lyrebird",
  "bowerbird","bird of paradise","lorikeet","lovebird","conure","parakeet",
  "cockatiel","galah","cockatoo","potoo","nightjar","whippoorwill","swift",
  "peregrine falcon","merlin","kestrel","hobby","bald eagle","golden eagle",
  "harpy eagle","barn owl","great horned owl","snowy owl","screech owl",
  // Reptiles
  "crocodile","alligator","caiman","gecko","lizard","iguana","chameleon",
  "komodo dragon","monitor lizard","skink","salamander","snake","python",
  "boa","cobra","viper","rattlesnake","anaconda","mamba","king cobra","garter snake",
  "tortoise","turtle","sea turtle","terrapin","tuatara","frilled lizard",
  // Amphibians
  "frog","toad","salamander","newt","axolotl","caecilian","tree frog","bullfrog",
  // Fish
  "goldfish","salmon","trout","tuna","cod","bass","perch","pike","carp","catfish",
  "tilapia","herring","sardine","anchovy","mackerel","swordfish","marlin",
  "barracuda","grouper","snapper","flounder","halibut","sole","plaice","eel",
  "moray eel","pufferfish","clownfish","angelfish","guppy","betta","tetra",
  "cichlid","discus","stickleback","minnow","roach","dace","chub","bream",
  "mullet","sturgeon","paddlefish","gar","bowfin","mudfish","lungfish",
  // Other commonly known animals
  "jellyfish","octopus","squid","cuttlefish","clam","oyster","mussel","scallop",
  "crab","lobster","shrimp","prawn","crayfish","barnacle","sea urchin","starfish",
  "sea star","sea horse","sea horse","seahorse","coral","anemone","worm",
  "snail","slug","spider","scorpion","centipede","millipede","beetle","butterfly",
  "moth","bee","wasp","ant","termite","grasshopper","cricket","dragonfly","damselfly",
  "mantis","cockroach","fly","mosquito","flea","louse","tick","mite",
]);

function isValidAnimal(input: string): boolean {
  const val = input.trim().toLowerCase();
  if (!val) return false;
  if (VALID_ANIMALS.has(val)) return true;
  // Also allow plural forms (e.g. "dogs", "cats")
  if (val.endsWith("s") && VALID_ANIMALS.has(val.slice(0, -1))) return true;
  if (val.endsWith("es") && VALID_ANIMALS.has(val.slice(0, -2))) return true;
  if (val.endsWith("s") && VALID_ANIMALS.has(val.slice(0, -1) + "y".replace(/ies$/, "y"))) return true;
  // Partial suffix check for common plurals ending in "ies" → "y"
  if (val.endsWith("ies") && VALID_ANIMALS.has(val.slice(0, -3) + "y")) return true;
  return false;
}

function formatTime(s: number): string {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${sec.toString().padStart(2, "0")}`;
}

/* ─────────────────────────────────────────
   PASSWORD MODAL
───────────────────────────────────────── */

function PasswordModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const [val, setVal] = useState("");
  const [error, setError] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const submit = () => {
    if (val === ADMIN_PASSWORD) {
      onSuccess();
    } else {
      setError(true);
      setVal("");
      setTimeout(() => setError(false), 2000);
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.55)",
        zIndex: 9000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: "white",
          borderRadius: 12,
          padding: "32px 28px",
          width: "100%",
          maxWidth: 400,
          boxShadow: "0 8px 40px rgba(0,0,0,0.2)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            fontSize: 13,
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: "0.08em",
            color: "#5c3d9e",
            marginBottom: 8,
          }}
        >
          Researcher Access
        </div>
        <div
          style={{
            fontSize: 20,
            fontWeight: 700,
            marginBottom: 6,
            color: "var(--text)",
          }}
        >
          Admin Panel Login
        </div>
        <p
          style={{
            fontSize: 15,
            color: "var(--text-muted)",
            marginBottom: 20,
          }}
        >
          Enter the researcher password to continue.
        </p>
        <input
          ref={inputRef}
          type="password"
          className="form-input"
          placeholder="Password"
          value={val}
          onChange={(e) => { setVal(e.target.value); setError(false); }}
          onKeyDown={(e) => { if (e.key === "Enter") submit(); }}
          style={{
            borderColor: error ? "var(--danger)" : undefined,
            marginBottom: error ? 8 : 16,
          }}
        />
        {error && (
          <p style={{ color: "var(--danger)", fontSize: 14, fontWeight: 600, marginBottom: 16 }}>
            Incorrect password. Please try again.
          </p>
        )}
        <div style={{ display: "flex", gap: 10 }}>
          <button
            className="btn btn-primary"
            style={{ flex: 1 }}
            onClick={submit}
          >
            Enter
          </button>
          <button
            className="btn"
            style={{
              flex: 1,
              background: "var(--surface-alt)",
              border: "1px solid var(--border)",
              color: "var(--text-muted)",
            }}
            onClick={onClose}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────
   ADMIN PANEL
───────────────────────────────────────── */

interface StoredSession {
  id: string;
  age: string;
  technique: string;
  flagged: boolean;
  scoreNum: number;
  scratchpad: string;
  animals: string[];
  answers: number[];
  consentChecked: boolean;
  dateTime: string;
}

type SortKey = "age" | "technique" | "scoreNum" | "flagged" | "dateTime";

function AdminPanel({ onBack }: { onBack: () => void }) {
  const [sessions, setSessions] = useState<StoredSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("dateTime");
  const [sortAsc, setSortAsc] = useState(false);
  const [filterTechnique, setFilterTechnique] = useState("");
  const [filterFlag, setFilterFlag] = useState<"all" | "flagged" | "clean">("all");
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  const [lastRefreshed, setLastRefreshed] = useState<Date | null>(null);
  const [newCount, setNewCount] = useState(0);

  const fetchSessions = useCallback((isInitial = false) => {
    if (isInitial) setLoading(true);
    fetch("/api/sessions")
      .then(async (r) => {
        if (!r.ok) throw new Error(`Server returned ${r.status}`);
        const raw: unknown = await r.json();
        const data: StoredSession[] = Array.isArray(raw) ? (raw as StoredSession[]) : [];
        setSessions((prev) => {
          if (!isInitial && data.length > prev.length) {
            setNewCount(data.length - prev.length);
            setTimeout(() => setNewCount(0), 4000);
          }
          return data;
        });
        setFetchError("");
        setLastRefreshed(new Date());
      })
      .catch(() => setFetchError("Could not reach server — check your connection."))
      .finally(() => { if (isInitial) setLoading(false); });
  }, []);

  useEffect(() => {
    fetchSessions(true);
    const interval = setInterval(() => fetchSessions(false), 10000);
    return () => clearInterval(interval);
  }, [fetchSessions]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc((a) => !a);
    else { setSortKey(key); setSortAsc(true); }
  };

  const removeSession = (id: string) => {
    fetch(`/api/sessions/${id}`, { method: "DELETE" }).catch(() => {});
    setSessions((prev) => prev.filter((s) => s.id !== id));
    setExpandedRow(null);
  };

  const filtered = sessions
    .filter((s) => !filterTechnique || s.technique === filterTechnique)
    .filter((s) => filterFlag === "all" ? true : filterFlag === "flagged" ? s.flagged : !s.flagged);

  const sorted = [...filtered].sort((a, b) => {
    let av: string | number = a[sortKey] as string | number;
    let bv: string | number = b[sortKey] as string | number;
    if (sortKey === "scoreNum") { av = a.scoreNum; bv = b.scoreNum; }
    if (sortKey === "flagged") { av = a.flagged ? 1 : 0; bv = b.flagged ? 1 : 0; }
    if (av < bv) return sortAsc ? -1 : 1;
    if (av > bv) return sortAsc ? 1 : -1;
    return 0;
  });

  const avgScore = sessions.length
    ? (sessions.reduce((s, r) => s + r.scoreNum, 0) / sessions.length).toFixed(1)
    : "—";
  const flagCount = sessions.filter((s) => s.flagged).length;

  const byTechnique = TECHNIQUES.reduce<Record<string, number[]>>((acc, t) => {
    acc[t] = sessions.filter((s) => s.technique === t).map((s) => s.scoreNum);
    return acc;
  }, {});

  const byAge = AGE_GROUPS.reduce<Record<string, number[]>>((acc, g) => {
    acc[g] = sessions.filter((s) => s.age === g).map((s) => s.scoreNum);
    return acc;
  }, {});

  const SortIcon = ({ k }: { k: SortKey }) => (
    <span style={{ marginLeft: 4, opacity: sortKey === k ? 1 : 0.3, fontSize: 12 }}>
      {sortKey === k ? (sortAsc ? "▲" : "▼") : "⇅"}
    </span>
  );

  const exportCSV = () => {
    const header = "Age,Technique,Score,Flagged,Consent,Date/Time\n";
    const rows = sessions
      .map((s) => `"${s.age}","${s.technique}","${s.scoreNum} / 10","${s.flagged ? "FLAGGED" : "Clean"}","${s.consentChecked ? "Yes" : "No"}","${s.dateTime}"`)
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `experiment_results_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const clearAll = () => {
    if (window.confirm("Delete ALL stored sessions? This cannot be undone.")) {
      fetch("/api/sessions", { method: "DELETE" }).catch(() => {});
      setSessions([]);
    }
  };

  return (
    <div className="screen" style={{ background: "#f0f2f7" }}>
      <div className="screen-inner" style={{ maxWidth: 1000 }}>
        <div className="screen-header">
          <div className="screen-label" style={{ color: "#5c3d9e" }}>Researcher Access</div>
          <h1 className="screen-title">Admin Panel</h1>
          <p className="screen-subtitle">
            Session data is collected automatically from all devices as participants complete the experiment.
          </p>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 10, fontSize: 13, color: "var(--text-muted)" }}>
            <span style={{ display: "inline-block", width: 8, height: 8, borderRadius: "50%", background: fetchError ? "var(--danger)" : "var(--success)", flexShrink: 0 }} />
            {fetchError
              ? <span style={{ color: "var(--danger)", fontWeight: 600 }}>{fetchError}</span>
              : <span>Live — refreshes every 10 s{lastRefreshed ? ` · Last updated ${lastRefreshed.toLocaleTimeString()}` : ""}</span>
            }
            <button onClick={() => fetchSessions(false)} style={{ marginLeft: "auto", background: "none", border: "1px solid var(--border)", borderRadius: 6, padding: "3px 10px", fontSize: 12, cursor: "pointer", color: "var(--text-muted)", fontFamily: "var(--font)" }}>
              Refresh now
            </button>
          </div>
        </div>

        {newCount > 0 && (
          <div style={{ background: "#d4edda", border: "1px solid #b8dacc", borderRadius: 8, padding: "12px 16px", marginBottom: 16, color: "#2d6a4f", fontWeight: 700, fontSize: 14, display: "flex", alignItems: "center", gap: 8 }}>
            🎉 {newCount} new session{newCount > 1 ? "s" : ""} just arrived!
          </div>
        )}

        {loading && (
          <div style={{ textAlign: "center", padding: "48px 20px", color: "var(--text-muted)" }}>
            <div style={{ fontSize: 32, marginBottom: 12, animation: "spin 1s linear infinite", display: "inline-block" }}>⏳</div>
            <div style={{ fontSize: 15, fontWeight: 600 }}>Loading sessions…</div>
          </div>
        )}

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 24 }}>
          {[
            { label: "Total Sessions", value: sessions.length },
            { label: "Avg Score / 10", value: sessions.length ? avgScore : "—" },
            { label: "Flagged Sessions", value: flagCount, warn: flagCount > 0 },
            { label: "Techniques Used", value: sessions.length ? new Set(sessions.map((s) => s.technique)).size : "—" },
          ].map((stat) => (
            <div key={stat.label} className="card" style={{ padding: "16px 18px", textAlign: "center" }}>
              <div style={{ fontSize: 28, fontWeight: 800, color: stat.warn ? "var(--danger)" : "var(--accent)", lineHeight: 1, marginBottom: 6 }}>
                {stat.value}
              </div>
              <div style={{ fontSize: 13, color: "var(--text-muted)", fontWeight: 600 }}>{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Charts row */}
        {sessions.length > 0 && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24 }}>
            {/* Mean score by technique */}
            <div className="card">
              <div className="card-title" style={{ marginBottom: 16 }}>Mean Score by Technique</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {TECHNIQUES.map((t) => {
                  const scores = byTechnique[t];
                  const avg = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : null;
                  const pct = avg !== null ? (avg / 10) * 100 : 0;
                  return (
                    <div key={t}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, fontWeight: 600, marginBottom: 4, color: "var(--text)" }}>
                        <span>{t}</span>
                        <span style={{ color: "var(--text-muted)" }}>
                          {avg !== null ? `${avg.toFixed(1)} / 10 (n=${scores.length})` : "No data"}
                        </span>
                      </div>
                      <div style={{ height: 10, background: "#e0ddd6", borderRadius: 100, overflow: "hidden" }}>
                        <div style={{ height: "100%", width: `${pct}%`, background: "var(--accent)", borderRadius: 100, transition: "width 0.6s ease" }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Mean score by age group */}
            <div className="card">
              <div className="card-title" style={{ marginBottom: 16 }}>Mean Score by Age Group</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {AGE_GROUPS.map((g) => {
                  const scores = byAge[g];
                  const avg = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : null;
                  const pct = avg !== null ? (avg / 10) * 100 : 0;
                  return (
                    <div key={g}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, fontWeight: 600, marginBottom: 4, color: "var(--text)" }}>
                        <span>{g} years</span>
                        <span style={{ color: "var(--text-muted)" }}>
                          {avg !== null ? `${avg.toFixed(1)} / 10 (n=${scores.length})` : "No data"}
                        </span>
                      </div>
                      <div style={{ height: 10, background: "#e0ddd6", borderRadius: 100, overflow: "hidden" }}>
                        <div style={{ height: "100%", width: `${pct}%`, background: "#5c3d9e", borderRadius: 100, transition: "width 0.6s ease" }} />
                      </div>
                      {avg !== null && (
                        <div style={{ marginTop: 4, fontSize: 12, color: "var(--text-muted)" }}>
                          Range: {Math.min(...scores)} – {Math.max(...scores)} &nbsp;·&nbsp; Flagged: {sessions.filter((s) => s.age === g && s.flagged).length}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Toolbar */}
        {sessions.length > 0 && (
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 16, alignItems: "center" }}>
            <select className="form-select" style={{ maxWidth: 260, padding: "10px 36px 10px 14px" }} value={filterTechnique} onChange={(e) => setFilterTechnique(e.target.value)}>
              <option value="">All Techniques</option>
              {TECHNIQUES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            <select className="form-select" style={{ maxWidth: 180, padding: "10px 36px 10px 14px" }} value={filterFlag} onChange={(e) => setFilterFlag(e.target.value as typeof filterFlag)}>
              <option value="all">All Sessions</option>
              <option value="clean">Clean Only</option>
              <option value="flagged">Flagged Only</option>
            </select>
            <span style={{ fontSize: 14, color: "var(--text-muted)", flex: 1 }}>
              Showing {sorted.length} of {sessions.length} session{sessions.length !== 1 ? "s" : ""}
            </span>
            <button className="btn btn-success" onClick={exportCSV}>⬇ Export CSV</button>
            <button
              className="btn"
              style={{ background: "#fdecea", border: "1px solid #f5c6cb", color: "var(--danger)", fontWeight: 700 }}
              onClick={clearAll}
            >
              🗑 Clear All
            </button>
          </div>
        )}

        {/* Table */}
        {sorted.length > 0 ? (
          <div className="card" style={{ padding: 0, overflow: "hidden" }}>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 15 }}>
                <thead>
                  <tr style={{ background: "#f4f3ef", borderBottom: "2px solid var(--border)" }}>
                    {([
                      { key: "age", label: "Age Group" },
                      { key: "technique", label: "Technique" },
                      { key: "scoreNum", label: "Score" },
                      { key: "flagged", label: "Integrity" },
                      { key: "dateTime", label: "Date / Time" },
                    ] as { key: SortKey; label: string }[]).map(({ key, label }) => (
                      <th key={key} onClick={() => handleSort(key)} style={{ padding: "12px 16px", textAlign: "left", fontWeight: 700, fontSize: 13, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em", cursor: "pointer", whiteSpace: "nowrap", userSelect: "none" }}>
                        {label}<SortIcon k={key} />
                      </th>
                    ))}
                    <th style={{ padding: "12px 16px", width: 60 }} />
                  </tr>
                </thead>
                <tbody>
                  {sorted.map((s) => {
                    const isExpanded = expandedRow === s.id;
                    return (
                      <>
                        <tr key={s.id} style={{ borderBottom: "1px solid var(--border)", background: isExpanded ? "#f0f5fd" : "white", cursor: "pointer" }} onClick={() => setExpandedRow(isExpanded ? null : s.id)}>
                          <td style={{ padding: "13px 16px", color: "var(--text-muted)" }}>{s.age}</td>
                          <td style={{ padding: "13px 16px" }}>
                            <span style={{ display: "inline-block", padding: "2px 10px", borderRadius: 100, fontSize: 13, fontWeight: 700, background: "#ddeaf8", color: "var(--accent)" }}>{s.technique.split(" ")[0]}</span>
                          </td>
                          <td style={{ padding: "13px 16px" }}>
                            <span style={{ fontWeight: 800, fontSize: 17, color: s.scoreNum >= 8 ? "var(--success)" : s.scoreNum >= 5 ? "#7a5c00" : "var(--danger)" }}>{s.scoreNum}</span>
                            <span style={{ color: "var(--text-muted)", fontSize: 13 }}> / 10</span>
                          </td>
                          <td style={{ padding: "13px 16px" }}>
                            <span style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "3px 10px", borderRadius: 100, fontSize: 13, fontWeight: 700, background: s.flagged ? "#fdecea" : "#d4edda", color: s.flagged ? "var(--danger)" : "var(--success)" }}>
                              {s.flagged ? "⚠ Flagged" : "✓ Clean"}
                            </span>
                          </td>
                          <td style={{ padding: "13px 16px", fontSize: 13, color: "var(--text-muted)", whiteSpace: "nowrap" }}>{s.dateTime}</td>
                          <td style={{ padding: "13px 16px", textAlign: "center" }}>
                            <button onClick={(e) => { e.stopPropagation(); removeSession(s.id); }} style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer", fontSize: 16, padding: 4, borderRadius: 4 }} title="Remove session">✕</button>
                          </td>
                        </tr>
                        {isExpanded && (
                          <tr key={`${s.id}-exp`}>
                            <td colSpan={6} style={{ padding: "16px 24px", background: "#f7f9fd", borderBottom: "2px solid var(--border)" }}>
                              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 16 }}>
                                <div>
                                  <div style={{ fontWeight: 700, fontSize: 13, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 6 }}>Scratchpad Notes</div>
                                  <div style={{ background: "white", border: "1px solid var(--border)", borderRadius: 6, padding: "10px 14px", fontSize: 14, color: s.scratchpad ? "var(--text)" : "var(--text-muted)", fontStyle: s.scratchpad ? "normal" : "italic", whiteSpace: "pre-wrap", maxHeight: 120, overflowY: "auto" }}>
                                    {s.scratchpad || "No scratchpad data (N/A for this technique)"}
                                  </div>
                                </div>
                                <div>
                                  <div style={{ fontWeight: 700, fontSize: 13, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 6 }}>Distractor Animals ({(s.animals ?? []).filter(Boolean).length} / 15)</div>
                                  <div style={{ background: "white", border: "1px solid var(--border)", borderRadius: 6, padding: "10px 14px", fontSize: 14, color: (s.animals ?? []).filter(Boolean).length ? "var(--text)" : "var(--text-muted)", fontStyle: (s.animals ?? []).filter(Boolean).length ? "normal" : "italic", maxHeight: 120, overflowY: "auto" }}>
                                    {(s.animals ?? []).filter(Boolean).join(", ") || "No distractor data"}
                                  </div>
                                </div>
                              </div>
                              <div>
                                <div style={{ fontWeight: 700, fontSize: 13, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8 }}>Quiz Answers</div>
                                <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 6 }}>
                                  {QUESTIONS.map((q, qi) => {
                                    const ans = (s.answers ?? [])[qi];
                                    const correct = ans !== undefined && ans === q.correct;
                                    return (
                                      <div key={qi} title={`Q${qi+1}: ${q.text}\nAnswered: ${ans !== undefined ? q.options[ans] : "(no answer)"}`} style={{ background: correct ? "#d4edda" : "#fdecea", border: `1px solid ${correct ? "#b8dacc" : "#f5c6cb"}`, borderRadius: 6, padding: "6px 10px", fontSize: 13, fontWeight: 700, color: correct ? "var(--success)" : "var(--danger)", textAlign: "center" }}>
                                        Q{qi + 1} {correct ? "✓" : "✗"}
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                              <div style={{ marginTop: 10, fontSize: 13, color: "var(--text-muted)" }}>
                                Integrity consent: <strong style={{ color: s.consentChecked ? "var(--success)" : "var(--danger)" }}>{s.consentChecked ? "Confirmed" : "Not confirmed"}</strong>
                              </div>
                            </td>
                          </tr>
                        )}
                      </>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : sessions.length > 0 ? (
          <div className="card" style={{ textAlign: "center", padding: "40px", color: "var(--text-muted)" }}>No sessions match the current filters.</div>
        ) : (
          <div className="card" style={{ textAlign: "center", padding: "48px 20px", color: "var(--text-muted)" }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>📋</div>
            <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 8, color: "var(--text)" }}>No sessions yet</div>
            <div style={{ fontSize: 15 }}>Sessions will appear here automatically as participants complete the experiment on this device.</div>
          </div>
        )}

        <div style={{ marginTop: 24, textAlign: "center" }}>
          <button className="btn" style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text-muted)" }} onClick={onBack}>
            ← Back to Experiment
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────
   ROOT — handles admin routing in-app
───────────────────────────────────────── */

export default function App() {
  const [showAdmin, setShowAdmin] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  if (showAdmin) return <AdminPanel onBack={() => setShowAdmin(false)} />;

  return (
    <>
      {showPasswordModal && (
        <PasswordModal
          onClose={() => setShowPasswordModal(false)}
          onSuccess={() => { setShowPasswordModal(false); setShowAdmin(true); }}
        />
      )}
      <Experiment onAdminClick={() => setShowPasswordModal(true)} />
    </>
  );
}

/* ─────────────────────────────────────────
   MAIN EXPERIMENT
───────────────────────────────────────── */

function Experiment({ onAdminClick }: { onAdminClick: () => void }) {
  const [screen, setScreen] = useState<Screen>(1);

  // Screen 1 state (no name field)
  const [participantAge, setParticipantAge] = useState<AgeGroup | "">("");
  const [technique, setTechnique] = useState<Technique | "">("");

  // Screen 2 state
  const [scratchpad, setScratchpad] = useState("");

  // Screen 3 state (timer)
  const [readingTime, setReadingTime] = useState(TIMER_DURATION);
  const readingTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Screen 4 state
  const [distractorTime, setDisctractorTime] = useState(TIMER_DURATION);
  const [animalInputs, setAnimalInputs] = useState<string[]>(Array(15).fill(""));
  const distractorTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Screen 5 state
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);

  // Screen 6 state
  const [consentChecked, setConsentChecked] = useState(false);

  // Anti-cheat
  const [showWarning, setShowWarning] = useState(false);
  const [isFlagged, setIsFlagged] = useState(false);

  // Prevent back navigation
  useEffect(() => {
    history.pushState(null, "", location.href);
    const onPopState = () => history.pushState(null, "", location.href);
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  // Anti-copy/right-click on passage screen
  useEffect(() => {
    if (screen !== 3) return;
    const block = (e: Event) => e.preventDefault();
    document.addEventListener("contextmenu", block);
    document.addEventListener("copy", block);
    document.addEventListener("cut", block);
    const keyBlock = (e: KeyboardEvent) => {
      const ctrl = e.ctrlKey || e.metaKey;
      if (ctrl && (e.key === "c" || e.key === "x" || e.key === "a")) e.preventDefault();
    };
    document.addEventListener("keydown", keyBlock);
    return () => {
      document.removeEventListener("contextmenu", block);
      document.removeEventListener("copy", block);
      document.removeEventListener("cut", block);
      document.removeEventListener("keydown", keyBlock);
    };
  }, [screen]);

  // Tab-switch detection for screens 3, 4, 5
  useEffect(() => {
    if (screen < 3 || screen > 5) return;
    const onVisibility = () => {
      if (document.hidden) { setIsFlagged(true); setShowWarning(true); }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [screen]);

  // Reading timer (screen 3)
  useEffect(() => {
    if (screen !== 3) return;
    setReadingTime(TIMER_DURATION);
    readingTimerRef.current = setInterval(() => {
      setReadingTime((t) => {
        if (t <= 1) { clearInterval(readingTimerRef.current!); goToScreen(4); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => { if (readingTimerRef.current) clearInterval(readingTimerRef.current); };
  }, [screen]);

  // Distractor timer (screen 4)
  useEffect(() => {
    if (screen !== 4) return;
    setDisctractorTime(TIMER_DURATION);
    setAnimalInputs(Array(15).fill(""));
    distractorTimerRef.current = setInterval(() => {
      setDisctractorTime((t) => {
        if (t <= 1) { clearInterval(distractorTimerRef.current!); goToScreen(5); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => { if (distractorTimerRef.current) clearInterval(distractorTimerRef.current); };
  }, [screen]);

  // Auto-advance when 15 valid animals filled
  useEffect(() => {
    if (screen !== 4) return;
    const validFilled = animalInputs.filter((v) => isValidAnimal(v)).length;
    if (validFilled === 15) {
      if (distractorTimerRef.current) clearInterval(distractorTimerRef.current);
      goToScreen(5);
    }
  }, [animalInputs, screen]);

  const goToScreen = useCallback((s: Screen) => {
    setScreen(s);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleStartExperiment = () => {
    if (!participantAge || !technique) return;
    setCurrentQuestion(0);
    setAnswers([]);
    setSelectedOption(null);
    goToScreen(2);
  };

  // sessionIdRef is set once when the experiment ends so we can update consent later
  const sessionIdRef = useRef<string>("");

  const handleNextQuestion = () => {
    if (selectedOption === null) return;
    const newAnswers = [...answers, selectedOption];
    setAnswers(newAnswers);
    setSelectedOption(null);
    if (currentQuestion < QUESTIONS.length - 1) {
      setCurrentQuestion((q) => q + 1);
    } else {
      // Auto-save to server before navigating to results
      const finalScore = newAnswers.filter((a, i) => a === QUESTIONS[i].correct).length;
      const sessionId = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      sessionIdRef.current = sessionId;
      const record: StoredSession = {
        id: sessionId,
        age: participantAge,
        technique,
        flagged: isFlagged,
        scoreNum: finalScore,
        scratchpad,
        animals: animalInputs.map((v) => v.trim()).filter(Boolean),
        answers: newAnswers,
        consentChecked: false,
        dateTime: new Date().toLocaleString(),
      };
      fetch("/api/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(record),
      }).catch(() => {});
      goToScreen(6);
    }
  };

  // When consent changes on screen 6, patch the stored record
  const consentInitRef = useRef(false);
  useEffect(() => {
    if (screen !== 6 || !sessionIdRef.current) return;
    if (!consentInitRef.current) { consentInitRef.current = true; return; }
    fetch(`/api/sessions/${sessionIdRef.current}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ consentChecked }),
    }).catch(() => {});
  }, [consentChecked, screen]);

  const score = answers.filter((a, i) => a === QUESTIONS[i].correct).length;

  const readingPct = (readingTime / TIMER_DURATION) * 100;
  const distractorPct = (distractorTime / TIMER_DURATION) * 100;
  const isReadingUrgent = readingTime <= 30;
  const isDisctractorUrgent = distractorTime <= 30;
  const showScratchpad = SCRATCHPAD_TECHNIQUES.includes(technique as Technique);
  const validFilledCount = animalInputs.filter((v) => isValidAnimal(v)).length;
  const gradeLabel = score >= 8 ? "Excellent" : score >= 5 ? "Good" : "Needs Review";
  const gradeClass = score >= 8 ? "high" : score >= 5 ? "mid" : "low";

  return (
    <div>
      {showWarning && (
        <div className="overlay">
          <div className="overlay-icon">⚠️</div>
          <div className="overlay-title">Tab Switch Detected!</div>
          <div className="overlay-body">You navigated away from this tab. This action has been recorded and flagged in your session data.</div>
          <button className="overlay-dismiss" onClick={() => setShowWarning(false)}>I Understand — Return to Experiment</button>
        </div>
      )}

      {/* ── SCREEN 1: Welcome & Assignment ── */}
      {screen === 1 && (
        <div className="screen">
          {/* Admin button — top right */}
          <div style={{ position: "fixed", top: 16, right: 20, zIndex: 100 }}>
            <button
              onClick={onAdminClick}
              style={{
                padding: "8px 16px",
                fontSize: 13,
                fontWeight: 700,
                fontFamily: "var(--font)",
                background: "rgba(255,255,255,0.85)",
                border: "1px solid var(--border)",
                borderRadius: "var(--radius-sm)",
                color: "var(--text-muted)",
                cursor: "pointer",
                backdropFilter: "blur(6px)",
                boxShadow: "0 1px 6px rgba(0,0,0,0.08)",
                transition: "all 0.2s",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "var(--accent)")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-muted)")}
            >
              🔒 Admin
            </button>
          </div>

          <div className="screen-inner">
            <div className="screen-header">
              <h1 className="screen-title">Memory & Learning Experiment</h1>
              <p className="screen-subtitle">
                Please complete all fields below to begin. Your responses will be kept confidential and used only for research purposes.
              </p>
            </div>

            <div className="card">
              <div className="card-title">Participant Information</div>
              <div className="card-subtitle">All fields are required before you can proceed.</div>

              <div className="form-group">
                <label className="form-label" htmlFor="age">Age Group</label>
                <select id="age" className="form-select" value={participantAge} onChange={(e) => setParticipantAge(e.target.value as AgeGroup)} style={{ maxWidth: 260 }}>
                  <option value="">— Select your age group —</option>
                  {AGE_GROUPS.map((g) => <option key={g} value={g}>{g} years</option>)}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="technique">Assigned Memory Technique</label>
                <select id="technique" className="form-select" value={technique} onChange={(e) => setTechnique(e.target.value as Technique)}>
                  <option value="">— Select your assigned technique —</option>
                  {TECHNIQUES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>

              <div className="btn-actions">
                <button className="btn btn-primary btn-lg" onClick={handleStartExperiment} disabled={!participantAge || !technique}>
                  Start Experiment →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── SCREEN 2: Strategy Instructions ── */}
      {screen === 2 && (
        <div className="screen">
          <div className="screen-inner">
            <div className="screen-header">
              <div className="screen-label">Step 1 of 5</div>
              <h1 className="screen-title">Your Reading Strategy</h1>
              <p className="screen-subtitle">Read and understand your assigned technique before proceeding to the passage.</p>
            </div>

            <div className="instruction-card">
              <div className="instruction-card-tag">{technique}</div>
              <p className="instruction-card-text">{INSTRUCTIONS[technique as Technique]}</p>
            </div>

            {showScratchpad && (
              <div className="card">
                <div className="scratchpad-label">Scratchpad <span className="scratchpad-badge">Required</span></div>
                <p style={{ fontSize: "var(--font-size-sm)", color: "var(--text-muted)", marginBottom: 12 }}>
                  Use this scratchpad to type your{" "}
                  {technique.toLowerCase().includes("count") ? "counts" : technique.toLowerCase().includes("rhym") ? "rhymes" : "adjectives"}{" "}
                  as you read the passage below.
                </p>
                <textarea
                  className="form-textarea"
                  placeholder={technique.includes("Counting") ? "e.g. Sentila = 7, mother = 6, clay = 4 ..." : technique.includes("Rhyming") ? "e.g. Sentila → vanilla, mother → another ..." : "e.g. Sentila = determined, clay = heavy, bamboo = tall ..."}
                  value={scratchpad}
                  onChange={(e) => setScratchpad(e.target.value)}
                />
              </div>
            )}

            <div className="card">
              <p style={{ color: "var(--text-muted)", fontSize: "var(--font-size-sm)" }}>
                When you click <strong>Begin Reading</strong>, a 2-minute timer will start automatically. You will be automatically advanced to the next section when the time is up.
              </p>
              <div className="btn-actions">
                <button className="btn btn-primary btn-lg" onClick={() => goToScreen(3)}>Begin Reading →</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── SCREEN 3: Reading Passage ── */}
      {screen === 3 && (
        <div className="screen">
          <div className="screen-inner">
            <div className="progress-bar-wrap">
              <div className="progress-bar-header">
                <span className="progress-bar-label">Reading Time Remaining</span>
                <span className={`progress-bar-time${isReadingUrgent ? " urgent" : ""}`}>{formatTime(readingTime)}</span>
              </div>
              <div className="progress-bar-track">
                <div className={`progress-bar-fill reading${isReadingUrgent ? " urgent" : ""}`} style={{ width: `${readingPct}%` }} />
              </div>
            </div>

            {showScratchpad && (
              <div className="card" style={{ marginBottom: 20 }}>
                <div className="scratchpad-label">Scratchpad <span className="scratchpad-badge">Active</span></div>
                <textarea className="form-textarea" placeholder="Type your notes here while reading..." value={scratchpad} onChange={(e) => setScratchpad(e.target.value)} style={{ minHeight: 80 }} />
              </div>
            )}

            <div className="card">
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
                <span className="badge badge-accent">{technique}</span>
                <span style={{ fontSize: "var(--font-size-sm)", color: "var(--text-muted)" }}>Read carefully — remember as much as you can</span>
              </div>
              <div className="divider" style={{ marginTop: 0, marginBottom: 20 }} />
              <p className="passage-text">{PASSAGE}</p>
            </div>
          </div>
        </div>
      )}

      {/* ── SCREEN 4: Distractor Task ── */}
      {screen === 4 && (
        <div className="screen">
          <div className="screen-inner">
            <div className="progress-bar-wrap">
              <div className="progress-bar-header">
                <span className="progress-bar-label">Time Remaining</span>
                <span className={`progress-bar-time${isDisctractorUrgent ? " urgent" : ""}`}>{formatTime(distractorTime)}</span>
              </div>
              <div className="progress-bar-track">
                <div className={`progress-bar-fill reading${isDisctractorUrgent ? " urgent" : ""}`} style={{ width: `${distractorPct}%` }} />
              </div>
            </div>

            <div className="card">
              <div className="card-title">Short-Term Memory Flush</div>
              <div className="card-subtitle">
                You have 2 minutes. Type the names of 15 unique animals or birds into the boxes below. Only recognised animal/bird names count. This section auto-advances when all 15 are valid.
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20, padding: "10px 14px", background: "var(--surface-alt)", borderRadius: "var(--radius-sm)", border: "1px solid var(--border)" }}>
                <span style={{ fontSize: "var(--font-size-sm)", color: "var(--text-muted)", fontWeight: 600 }}>Valid entries:</span>
                <span style={{ fontSize: "var(--font-size-lg)", fontWeight: 700, color: validFilledCount === 15 ? "var(--success)" : "var(--accent)" }}>{validFilledCount} / 15</span>
              </div>

              <div className="distractor-grid">
                {animalInputs.map((val, i) => {
                  const trimmed = val.trim();
                  const valid = isValidAnimal(val);
                  const hasInput = trimmed.length > 0;
                  return (
                    <div className="distractor-item" key={i}>
                      <span className="distractor-num">{i + 1}.</span>
                      <div style={{ flex: 1, position: "relative" }}>
                        <input
                          type="text"
                          className="distractor-input"
                          value={val}
                          placeholder="Animal or bird"
                          onChange={(e) => {
                            const next = [...animalInputs];
                            next[i] = e.target.value;
                            setAnimalInputs(next);
                          }}
                          autoComplete="off"
                          style={{
                            width: "100%",
                            borderColor: hasInput ? (valid ? "var(--success)" : "var(--danger)") : undefined,
                            background: hasInput ? (valid ? "#f0faf5" : "#fef5f5") : undefined,
                            paddingRight: hasInput ? 28 : undefined,
                          }}
                        />
                        {hasInput && (
                          <span style={{ position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)", fontSize: 14, color: valid ? "var(--success)" : "var(--danger)", pointerEvents: "none" }}>
                            {valid ? "✓" : "✗"}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <p style={{ marginTop: 14, fontSize: 13, color: "var(--text-muted)" }}>
                ✗ means the entry is not recognised as an animal or bird name — check your spelling.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ── SCREEN 5: Quiz ── */}
      {screen === 5 && currentQuestion < QUESTIONS.length && (
        <div className="screen">
          <div className="screen-inner">
            <div className="screen-header" style={{ textAlign: "left" }}>
              <div className="screen-label">Memory Quiz</div>
              <h1 className="screen-title">Answer from Memory</h1>
              <p className="screen-subtitle" style={{ textAlign: "left" }}>Select the best answer. Answers are locked once confirmed.</p>
            </div>

            <div className="card">
              <div className="quiz-progress-meta">
                <span className="quiz-count">Question {currentQuestion + 1} of {QUESTIONS.length}</span>
                <div className="quiz-dots">
                  {QUESTIONS.map((_, i) => (
                    <div key={i} className={`quiz-dot${i < currentQuestion ? " done" : i === currentQuestion ? " current" : ""}`} />
                  ))}
                </div>
              </div>

              <div className="divider" />

              <p className="quiz-question">{QUESTIONS[currentQuestion].text}</p>

              <div className="quiz-options">
                {QUESTIONS[currentQuestion].options.map((opt, i) => (
                  <button key={i} className={`quiz-option${selectedOption === i ? " selected" : ""}`} onClick={() => setSelectedOption(i)}>
                    <span className="quiz-radio" />
                    {opt}
                  </button>
                ))}
              </div>

              <div className="btn-actions">
                <button className="btn btn-primary btn-lg" onClick={handleNextQuestion} disabled={selectedOption === null}>
                  {currentQuestion < QUESTIONS.length - 1 ? "Next Question →" : "Submit Answers →"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── SCREEN 6: Results ── */}
      {screen === 6 && (
        <div className="screen">
          <div className="screen-inner">
            <div className="screen-header">
              <div className="screen-label">Experiment Complete</div>
              <h1 className="screen-title">Your Results</h1>
              <p className="screen-subtitle">Thank you for participating. Your responses have been automatically recorded.</p>
            </div>

            {isFlagged && (
              <div style={{ background: "#fdecea", border: "2px solid var(--danger)", borderRadius: "var(--radius-sm)", padding: "14px 18px", marginBottom: 20, color: "var(--danger)", fontWeight: 700, fontSize: "var(--font-size-sm)", display: "flex", alignItems: "center", gap: 10 }}>
                ⚠️ This session has been flagged: a tab switch was detected and has been recorded in your session data.
              </div>
            )}

            <div className="score-banner">
              <div className="score-number">{score}/{QUESTIONS.length}</div>
              <div className="score-label">Questions Answered Correctly</div>
              <span className={`score-grade ${gradeClass}`}>{gradeLabel}</span>
            </div>

            <div className="card" style={{ marginBottom: 20 }}>
              <div className="card-title" style={{ marginBottom: 16 }}>Session Summary</div>
              <table className="summary-table">
                <tbody>
                  <tr><td>Age Group</td><td>{participantAge}</td></tr>
                  <tr><td>Technique</td><td>{technique}</td></tr>
                  <tr><td>Quiz Score</td><td>{score} out of {QUESTIONS.length} ({Math.round((score / QUESTIONS.length) * 100)}%)</td></tr>
                  <tr>
                    <td>Tab Switch Flag</td>
                    <td style={{ color: isFlagged ? "var(--danger)" : "var(--success)", fontWeight: 600 }}>
                      {isFlagged ? "FLAGGED" : "Clean — no violations"}
                    </td>
                  </tr>
                  {showScratchpad && scratchpad.trim() && (
                    <tr>
                      <td>Scratchpad</td>
                      <td style={{ fontStyle: "italic", color: "var(--text-muted)", maxWidth: 360, wordBreak: "break-word" }}>
                        {scratchpad.trim().slice(0, 120)}{scratchpad.trim().length > 120 ? "…" : ""}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <label className="consent-row" style={{ cursor: "pointer" }} onClick={() => setConsentChecked((c) => !c)}>
              <input type="checkbox" checked={consentChecked} onChange={() => setConsentChecked((c) => !c)} onClick={(e) => e.stopPropagation()} />
              <span className="consent-text">I confirm that I completed this study honestly, without screenshotting the passage, copy-pasting any content, or using any external aid or reference material.</span>
            </label>

            <div style={{ marginTop: 20, padding: "14px 18px", background: "#f0faf5", border: "1px solid #b8dacc", borderRadius: "var(--radius-sm)", fontSize: "var(--font-size-sm)", color: "#2d6a4f", textAlign: "center" }}>
              ✓ Your session data has been recorded. You may now close this window.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
