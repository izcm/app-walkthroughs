import { Fade, FadeProps } from "./Fade";

// hidden, then fades in
export function FadeIn(props: FadeProps) {
  return <Fade {...props} from={0} to={1} />;
}
