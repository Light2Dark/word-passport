import stamp from "./stamp.webp";

export function StampObject() {
  return (
    <img src={stamp} width={448} height={528} className="stamp-object" alt="" draggable={false} />
  );
}
