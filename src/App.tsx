import { useState, useEffect, useCallback, useRef } from "react";
import "./App.css";

interface ChampionData {
  name: string;
  skins: { num: number }[];
  spells: { image: { full: string } }[];
}

interface Guess {
  name: string;
  correct: boolean;
}

type Category = "skin" | "skill";

const SPELL_KEYS = ["Q", "W", "E", "R"] as const;

function formatSkillLabel(champion: string, spellKey: string): string {
  return `${champion} (${spellKey})`;
}

function App() {
  const [champ1, setChamp1] = useState("");
  const [champ2, setChamp2] = useState("");
  const [skinUrl, setSkinUrl] = useState("");
  const [skillUrl, setSkillUrl] = useState("");
  const [skillSpellKey, setSkillSpellKey] = useState("");
  const [containerSize, setContainerSize] = useState({ width: 200, height: 200 });

  const [activeCategory, setActiveCategory] = useState<Category>("skin");
  const [skinGuesses, setSkinGuesses] = useState<Guess[]>([]);
  const [skillGuesses, setSkillGuesses] = useState<Guess[]>([]);
  const [skinSolved, setSkinSolved] = useState(false);
  const [skillSolved, setSkillSolved] = useState(false);
  const [guessInput, setGuessInput] = useState("");
  const [skillRotation, setSkillRotation] = useState(0);

  const imageRef = useRef<HTMLImageElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const baseUrl = "https://ddragon.leagueoflegends.com/cdn/14.17.1";

  const randomNumber = useCallback((max: number): number => {
    return Math.floor(Math.random() * max);
  }, []);

  const getRandomChampion = useCallback(async (): Promise<string> => {
    try {
      const response = await fetch(`${baseUrl}/data/en_US/champion.json`);
      const { data } = await response.json();
      const champions = Object.keys(data);
      return champions[randomNumber(champions.length)];
    } catch (error) {
      console.error("Error fetching champion data:", error);
      return "Ahri";
    }
  }, [randomNumber]);

  const getChampionData = useCallback(
    async (champion: string): Promise<ChampionData> => {
      const response = await fetch(
        `${baseUrl}/data/en_US/champion/${champion}.json`,
      );
      const { data } = await response.json();
      return data[champion];
    },
    [],
  );

  const getRandomSkinUrl = useCallback(
    (data: ChampionData): string => {
      const skinIndex = randomNumber(data.skins.length);
      const skinNum = data.skins[skinIndex].num;
      return `https://ddragon.leagueoflegends.com/cdn/img/champion/splash/${data.name.replaceAll(" ", "")}_${skinNum}.jpg`;
    },
    [randomNumber],
  );

  const getRandomSkill = useCallback(
    (data: ChampionData): { url: string; key: string } => {
      const skillIndex = randomNumber(data.spells.length);
      const skillImage = data.spells[skillIndex]?.image?.full;
      return {
        url: `${baseUrl}/img/spell/${skillImage}`,
        key: SPELL_KEYS[skillIndex],
      };
    },
    [randomNumber, baseUrl],
  );

  const cropAndRandomCropPosition = useCallback(() => {
    if (!imageRef.current || !containerRef.current) return;

    const img = imageRef.current;
    const imgWidth = img.naturalWidth;
    const imgHeight = img.naturalHeight;

    if (imgWidth > 0 && imgHeight > 0) {
      const maxLeft = imgWidth - 200;
      const maxTop = imgHeight - 200;

      const randomLeft = Math.random() * maxLeft;
      const randomTop = Math.random() * maxTop;

      img.style.left = `-${randomLeft}px`;
      img.style.top = `-${randomTop}px`;
      img.style.width = `${imgWidth}px`;
      img.style.height = `${imgHeight}px`;
    }
  }, []);

  const growImageContainer = useCallback(() => {
    setContainerSize((prev) => ({
      width: prev.width + 80,
      height: prev.height + 80,
    }));
  }, []);

  const resetImageSize = useCallback(() => {
    if (!imageRef.current) return;
    const image = imageRef.current;
    image.style.left = "0px";
    image.style.top = "0px";
    setContainerSize({
      width: image.naturalWidth,
      height: image.naturalHeight,
    });
  }, []);

  const handleGuessSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const name = guessInput.trim();
      if (!name) return;

      if (activeCategory === "skin") {
        if (skinSolved) return;
        const correct = name.toLowerCase() === champ1.toLowerCase();
        setSkinGuesses((prev) => [...prev, { name, correct }]);
        if (correct) {
          setSkinSolved(true);
          resetImageSize();
        } else {
          growImageContainer();
        }
      } else {
        if (skillSolved) return;
        const correct = name.toLowerCase() === champ2.toLowerCase();
        setSkillGuesses((prev) => [...prev, { name, correct }]);
        if (correct) {
          setSkillSolved(true);
        }
      }

      setGuessInput("");
    },
    [
      guessInput,
      activeCategory,
      champ1,
      champ2,
      skinSolved,
      skillSolved,
      resetImageSize,
      growImageContainer,
    ],
  );

  useEffect(() => {
    const controller = new AbortController();

    const initializeGame = async () => {
      try {
        const champion1 = await getRandomChampion();
        const champion2 = await getRandomChampion();

        if (controller.signal.aborted) return;

        setChamp1(champion1);
        setChamp2(champion2);

        const championData1 = await getChampionData(champion1);
        const championData2 = await getChampionData(champion2);

        if (controller.signal.aborted) return;

        setSkinUrl(getRandomSkinUrl(championData1));

        const skill = getRandomSkill(championData2);
        setSkillUrl(skill.url);
        setSkillSpellKey(skill.key);
        setSkillRotation([90, 180, 270][randomNumber(3)]);
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error("Error initializing game:", error);
        }
      }
    };

    initializeGame();
    return () => controller.abort();
  }, [
    getRandomChampion,
    getChampionData,
    getRandomSkinUrl,
    getRandomSkill,
    randomNumber,
  ]);

  const guesses = activeCategory === "skin" ? skinGuesses : skillGuesses;
  const solved = activeCategory === "skin" ? skinSolved : skillSolved;

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="w-[200px] shrink-0 bg-lol-sidebar border-r border-lol-border flex flex-col p-6">
        <h1 className="text-lol-gold font-bold text-xl tracking-wide mb-8">
          loldele
        </h1>

        <nav className="flex flex-col gap-1">
          {(["skin", "skill"] as const).map((cat) => {
            const active = activeCategory === cat;
            const catSolved = cat === "skin" ? skinSolved : skillSolved;
            return (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`flex items-center gap-2 px-3 py-2 rounded text-sm font-medium text-left transition-colors ${
                  active
                    ? "bg-lol-card text-lol-gold-light"
                    : "text-lol-text hover:text-lol-gold-light hover:bg-lol-card/50"
                }`}
              >
                <span
                  className={`inline-block w-2 h-2 rounded-full ${
                    catSolved
                      ? "bg-green-500"
                      : active
                        ? "bg-lol-gold"
                        : "border border-lol-text"
                  }`}
                />
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main content */}
      <main className="flex-1 flex flex-col items-center py-10 px-6 overflow-y-auto">
        {/* Challenge image */}
        {activeCategory === "skin" ? (
          <div
            ref={containerRef}
            className="relative overflow-hidden rounded-lg bg-black image-container"
            style={{
              width: `${containerSize.width}px`,
              height: `${containerSize.height}px`,
            }}
          >
            <img
              ref={imageRef}
              src={skinUrl}
              alt="Champion skin"
              className="champion-image absolute max-w-none"
              onLoad={cropAndRandomCropPosition}
            />
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3">
            {skillUrl && (
              <div className="overflow-hidden rounded-lg border border-lol-border p-3 bg-lol-card">
                <img
                  src={skillUrl}
                  alt="Champion skill"
                  className={`block rounded transition-all duration-500 ${skillSolved ? "" : "grayscale"}`}
                  style={{
                    width: "120px",
                    height: "120px",
                    transform: skillSolved ? "rotate(0deg)" : `rotate(${skillRotation}deg)`,
                  }}
                />
              </div>
            )}
            {skillSolved && (
              <span className="text-lol-gold-light font-semibold">
                {formatSkillLabel(champ2, skillSpellKey)}
              </span>
            )}
          </div>
        )}

        {/* Guess input */}
        {!solved ? (
          <form
            onSubmit={handleGuessSubmit}
            className="flex gap-2 mt-6 w-full max-w-md"
          >
            <input
              type="text"
              value={guessInput}
              onChange={(e) => setGuessInput(e.target.value)}
              placeholder="Type champion name..."
              className="flex-1 px-4 py-2 rounded bg-lol-card border border-lol-border text-lol-gold-light placeholder:text-lol-text/50 outline-none focus:border-lol-gold transition-colors"
            />
            <button
              type="submit"
              className="px-5 py-2 rounded bg-lol-gold text-lol-dark font-semibold hover:brightness-110 transition"
            >
              Go
            </button>
          </form>
        ) : (
          <p className="mt-6 text-green-400 font-semibold">
            Solved!
          </p>
        )}

        {/* Guess history */}
        {guesses.length > 0 && (
          <div className="mt-8 w-full max-w-md">
            <h2 className="text-lol-gold-light text-sm font-semibold mb-3 uppercase tracking-wider">
              Guesses
            </h2>
            <div className="flex flex-col gap-1">
              {guesses.map((g, i) => (
                <div
                  key={i}
                  className={`flex items-center justify-between px-4 py-2 rounded ${
                    g.correct
                      ? "bg-green-900/30 border border-green-700/50"
                      : "bg-lol-card border border-lol-border"
                  }`}
                >
                  <span className="text-lol-gold-light">{g.name}</span>
                  <span>{g.correct ? "\u2713" : "\u2717"}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
