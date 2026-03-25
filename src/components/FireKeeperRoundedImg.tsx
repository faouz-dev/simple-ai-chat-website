import fireKeeperImg from "../assets/firekeeper.png";

export function FireKeepeRoundedImg(
  props: React.HTMLAttributes<HTMLDivElement>,
) {
  const className =
    props.className ??
    "flex size-30 items-center justify-center overflow-hidden rounded-full";
  return (
    <div {...props} className={className}>
      <img
        src={fireKeeperImg}
        alt="firekeeper"
        className="size-full object-cover object-center"
      />
    </div>
  );
}
