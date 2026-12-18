import { canTrack } from "./consent";

export const META_PIXEL_ID = "2067696820587747";

export const META_PIXEL_BOOTSTRAP = String.raw`
!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];}(window, document,'script');
`;

type Fbq = {
  (...args: unknown[]): void;
  callMethod?: (...args: unknown[]) => void;
  queue?: unknown[][];
  loaded?: boolean;
  version?: string;
};

declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
  }
}

let initialized = false;

function loadPixelScript() {
  if (document.getElementById("meta-pixel-script")) return;
  const script = document.createElement("script");
  script.id = "meta-pixel-script";
  script.async = true;
  script.src = "https://connect.facebook.net/en_US/fbevents.js";
  const firstScript = document.getElementsByTagName("script")[0];
  firstScript?.parentNode?.insertBefore(script, firstScript);
}

export async function syncMetaPixel(): Promise<boolean> {
  if (typeof window === "undefined" || !window.fbq) return false;
  const allowed = await canTrack("advertising");
  if (!allowed) {
    if (initialized) window.fbq("consent", "revoke");
    return false;
  }

  window.fbq("consent", "grant");
  loadPixelScript();
  if (!initialized) {
    initialized = true;
    window.fbq("init", META_PIXEL_ID, {}, { agent: "lovable" });
    window.fbq("track", "PageView");
  }
  return true;
}

export async function trackMetaEvent(
  eventName: "Lead" | "InitiateCheckout" | "Purchase",
  parameters: { value: number; currency: "BRL" } | Record<string, never> = {},
  eventID?: string,
): Promise<boolean> {
  const allowed = await syncMetaPixel();
  if (!allowed || !window.fbq) return false;
  if (eventID) window.fbq("track", eventName, parameters, { eventID });
  else window.fbq("track", eventName, parameters);
  return true;
}
