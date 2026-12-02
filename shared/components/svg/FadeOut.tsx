import { Fade, FadeProps } from "./Fade";

// visible, then fades out
export function FadeOut(props: FadeProps) {
  return <Fade {...props} from={1} to={0} />;
}
