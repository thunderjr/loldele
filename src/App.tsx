import { useState, useEffect, useCallback, useRef } from "react";
import "./App.css";

interface ChampionData {
  name: string;
  skins: { num: number }[];
  spells: { image: { full: string } }[];
}

function App() {
  const [champ1, setChamp1] = useState<string>("");
  const [champ2, setChamp2] = useState<string>("");
  const [skinUrl, setSkinUrl] = useState<string>("");
  const [skillUrl, setSkillUrl] = useState<string>("");
  const [containerSize, setContainerSize] = useState<{
    width: number;
    height: number;
  }>({
    width: 200,
    height: 200,
  });

  const imageRef = useRef<HTMLImageElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const skillImageRef = useRef<HTMLImageElement>(null);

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
      return "Ahri"; // Fallback to a default champion
    }
  }, [randomNumber]);

  const getChampionData = useCallback(
    async (champion: string): Promise<ChampionData> => {
      try {
        const response = await fetch(
          `${baseUrl}/data/en_US/champion/${champion}.json`,
        );
        const { data } = await response.json();
        return data[champion];
      } catch (error) {
        console.error(`Error fetching data for champion ${champion}:`, error);
        throw error;
      }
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

  const getRandomSkillUrl = useCallback(
    (data: ChampionData): string => {
      const skillIndex = randomNumber(data.spells.length);
      const skillImage = data.spells[skillIndex]?.image?.full;
      return `${baseUrl}/img/spell/${skillImage}`;
    },
    [randomNumber, baseUrl],
  );

  const cropAndRandomCropPosition = useCallback(() => {
    if (!imageRef.current || !containerRef.current) return;

    const img = imageRef.current;
    const imgWidth = img.naturalWidth;
    const imgHeight = img.naturalHeight;

    if (imgWidth > 0 && imgHeight > 0) {
      const maxLeft = imgWidth - 200; // Use fixed initial size as in original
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
    // Increase container size
    setContainerSize((prev) => ({
      width: prev.width + 80,
      height: prev.height + 80,
    }));
  }, []);

  const resetImageSize = useCallback(() => {
    if (!imageRef.current) return false;

    const image = imageRef.current;
    image.style.left = "0px";
    image.style.top = "0px";
    setContainerSize({
      width: image.naturalWidth,
      height: image.naturalHeight,
    });
    return true;
  }, []);

  const checkSkin = useCallback(
    (c: string): boolean => {
      const isCorrect = c.toLowerCase() === champ1.toLowerCase();
      if (isCorrect) return resetImageSize();
      growImageContainer();
      return isCorrect;
    },
    [champ1, growImageContainer, resetImageSize],
  );

  const checkSkill = useCallback(
    (c: string): boolean => {
      return c.toLowerCase() === champ2.toLowerCase();
    },
    [champ2],
  );

  useEffect(() => {
    const controller = new AbortController();

    const initializeGame = async () => {
      try {
        // Get random champions
        const champion1 = await getRandomChampion();
        const champion2 = await getRandomChampion();

        if (controller.signal.aborted) return;

        setChamp1(champion1);
        setChamp2(champion2);

        // Get champion data
        const championData1 = await getChampionData(champion1);
        const championData2 = await getChampionData(champion2);

        if (controller.signal.aborted) return;

        // Set skin and skill URLs
        const skinImageUrl = getRandomSkinUrl(championData1);
        const skillImageUrl = getRandomSkillUrl(championData2);

        setSkinUrl(skinImageUrl);
        setSkillUrl(skillImageUrl);

        // Set random rotation for skill image
        if (skillImageRef.current) {
          const randomRotation = [90, 180, 270][randomNumber(3)];
          skillImageRef.current.style.transform = `rotate(${randomRotation}deg)`;
        }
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
    getRandomSkillUrl,
    randomNumber,
  ]);


  return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-8 p-6 bg-gray-900 text-white">
      <h1 className="text-3xl font-bold mb-4">LoL Champion Guesser</h1>

      {/* Skin image container */}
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

      {/* Grow button */}
      <button
        className="w-48 py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow"
        onClick={growImageContainer}
      >
        Grow Image
      </button>

      {/* Skill image */}
      <div className="mt-4">
        <img
          ref={skillImageRef}
          src={skillUrl}
          alt="Champion skill"
          className="w-16 h-16 filter grayscale"
        />
      </div>

      {/* Developer tools (for testing) */}
      <div className="mt-8 p-4 bg-gray-800 rounded-lg">
        <h2 className="text-xl font-semibold mb-2">
          Debug Info (Remove in Production)
        </h2>
        <p>Champion 1 (Skin): {champ1}</p>
        <p>Champion 2 (Skill): {champ2}</p>
        <div className="flex gap-2 mt-2">
          <button
            className="bg-green-600 hover:bg-green-700 px-3 py-1 rounded text-sm"
            onClick={() => checkSkin(champ1)}
          >
            Test Correct Skin
          </button>
          <button
            className="bg-green-600 hover:bg-green-700 px-3 py-1 rounded text-sm"
            onClick={() => checkSkill(champ2)}
          >
            Test Correct Skill
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;
