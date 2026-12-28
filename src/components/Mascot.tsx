type Pose = "gift" | "sad";

export function Mascot({
  pose,
  alt = "",
  priority = false,
}: {
  pose: Pose;
  alt?: string;
  priority?: boolean;
}) {
  return (
    <img
      className="mascot"
      alt={alt}
      src={"/xi/" + pose + ".webp"}
      width={620}
      height={620}
      fetchPriority={priority ? "high" : "auto"}
      loading={priority ? "eager" : "lazy"}
    />
  );
}
