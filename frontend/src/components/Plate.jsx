import { imageUrl } from "../utils/format";

// A dish photo served on a painted blue-pottery plate
export default function Plate({ image, alt = "" }) {
  return (
    <span className="plate">
      <img src={imageUrl(image)} alt={alt} loading="lazy" />
    </span>
  );
}
