// The poster's starting state, shared by the poster tool and the hub's poster proof.
// Moved unchanged from src/app/social-media-poster/page.tsx.
import type { PosterState } from "@/lib/types";

export const DEFAULT_POSTER_STATE: PosterState = {
  topText:
    "JAMHURI YA MUUNGANO WA TANZANIA\nWIZARA YA FEDHA\nSOKO LA BIDHAA TANZANIA",
  heading: { content: "DENGU", position: { x: 54, y: 465 } },
  paragraph: {
    content:
      "TMX, COPRA, TCDC, WRRB na Serikali ya Mikoa ya **Singida, na Dodoma** Zinawataarifu Wanunuzi na Wadau wote kushiriki mnada wa zao la dengu Mikoa ya **Singida, na Dodoma**.\n\nMnada utafanyika **Jumatano**, tarehe **23/07/2025** Kuanzia **Saa Nne na nusu Asubuhi** Kwa njia ya Kidijitali.\n\nKaribuni wote",
    position: { x: 54, y: 560 },
  },
  backgroundImage: "/images/logos/tmx-logo.png",
  backgroundStyle: { objectFit: "cover", objectPosition: "center center" },
  headerFooterBackgroundColor: "#fefadf",
  dateCircle: {
    position: { x: 162, y: 300 },
    topText: { content: "Tarehe", position: { x: 100, y: 40 } },
    mainText: { content: "23", position: { x: 100, y: 90 } },
    bottomText: { content: "Julai\n2025", position: { x: 100, y: 160 } },
  },
  topLeftLogo: "/images/logos/government-logo.png",
  topRightLogo: "/images/logos/tmx-logo.png",
  footerLogos: [
    "/images/logos/tmx-logo.png",
    "/images/logos/wrrb-logo.png",
    "/images/logos/copra-logo.png",
    "/images/logos/tcdc-logo.png",
  ],
};
