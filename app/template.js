// Remounts on every navigation, which replays the entrance animation.
export default function Template({ children }) {
  return <div className="route">{children}</div>;
}
