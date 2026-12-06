import { createSignal, onSettled } from "solid-js";

export function useIsMobile() {
  const [isMobile, setIsMobile] = createSignal(false);
  onSettled(() => {
    const media = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  });
  return isMobile;
}
