import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";

const CONSENT_COUNTRIES = new Set(
  "AT,BE,BG,HR,CY,CZ,DK,EE,FI,FR,DE,GR,HU,IE,IT,LV,LT,LU,MT,NL,PL,PT,RO,SK,SI,ES,SE,IS,LI,NO,GB,CH,RE,GP,MQ,GF,YT,MF,AX,CA".split(
    ",",
  ),
);

// The no-JavaScript fallback is emitted only where advertising measurement is permitted.
export const getMetaNoscriptPermission = createServerFn({ method: "GET" }).handler(() => {
  const request = getRequest();
  if (request.headers.get("sec-gpc") === "1") return false;
  const country = request.headers.get("cf-ipcountry")?.toUpperCase();
  return Boolean(country && country !== "XX" && country !== "T1" && !CONSENT_COUNTRIES.has(country));
});
