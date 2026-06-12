import type { Phrase } from "../../types";
import animalsImg from "../../assets/images/animals.svg";
import houseImg from "../../assets/images/house.svg";
import foodImg from "../../assets/images/food.svg";
import schoolImg from "../../assets/images/school.svg";
import dailyImg from "../../assets/images/daily.svg";

const imageMap: Record<string, string> = {
  "animals.svg": animalsImg,
  "house.svg": houseImg,
  "food.svg": foodImg,
  "school.svg": schoolImg,
  "daily.svg": dailyImg,
};

interface PhraseCardProps {
  phrase: Phrase;
}

export function PhraseCard({ phrase }: PhraseCardProps) {
  const imgSrc = phrase.image_filename ? imageMap[phrase.image_filename] : null;

  return (
    <div className="phrase-card">
      <div className="phrase-card-image">
        {imgSrc ? (
          <img
            src={imgSrc}
            alt={`Illustration for: ${phrase.text}`}
            className="phrase-card-img"
          />
        ) : (
          <div className="phrase-card-placeholder" />
        )}
      </div>
      <p className="phrase-card-text">{phrase.text}</p>
    </div>
  );
}
