export const META_PIXEL_ID = "2067696820587747";

// Código base do Meta Pixel (carrega fbevents.js e registra o PageView).
export const META_PIXEL_BOOTSTRAP = `
!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
document,'script','https://connect.facebook.net/en_US/fbevents.js');
fbq('init','${META_PIXEL_ID}');
fbq('track','PageView');
`;

type EventData = Record<string, unknown>;

// Dispara um evento sem quebrar a página caso o script esteja bloqueado.
export function trackPixel(event: string, data?: EventData, eventID?: string) {
  try {
    const fbq = (window as any).fbq;
    if (typeof fbq !== "function") return;
    if (eventID) fbq("track", event, data || {}, { eventID });
    else fbq("track", event, data || {});
  } catch {
    /* rastreamento nunca deve afetar a compra */
  }
}

// Evento personalizado (só para medir o funil, não afeta a página).
export function trackPixelCustom(event: string, data?: EventData) {
  try {
    const fbq = (window as any).fbq;
    if (typeof fbq !== "function") return;
    fbq("trackCustom", event, data || {});
  } catch {
    /* rastreamento nunca deve afetar a compra */
  }
}
