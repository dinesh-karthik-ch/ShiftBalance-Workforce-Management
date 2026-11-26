import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Download, Smartphone } from "lucide-react";
import QRCode from "qrcode";

const buildUrl = "https://expo.dev/accounts/dineshkarthik_ch/projects/shiftbalance-mobile/builds/47b7aea1-9fcf-4649-ad25-868fac5ffd0d";
const siteUrl = import.meta.env.VITE_PUBLIC_SITE_URL?.trim();

export default function AndroidDownload() {
  const canvas = useRef(null);
  const [qrReady, setQrReady] = useState(false);
  const base = siteUrl || `${window.location.origin}${window.location.pathname}`;
  const target = new URL("#android-app", base).href;
  const isLocal = ["localhost", "127.0.0.1"].includes(new URL(target).hostname);

  useEffect(() => {
    if (!canvas.current) return;
    QRCode.toCanvas(canvas.current, target, {
      width: 152, margin: 0, errorCorrectionLevel: "M",
      color: { dark: "#14213D", light: "#FFFFFF" },
    }).then(() => setQrReady(true)).catch(() => setQrReady(false));
  }, [target]);

  return <section id="android-app" className="site-android" aria-labelledby="android-title">
    <div className="site-container"><div className="site-android-panel">
      <div className="site-android-copy"><span className="site-android-eyebrow"><Smartphone size={17} /> SHIFTBALANCE FOR ANDROID</span>
        <h2 id="android-title">Your workweek,<br /><em>in your pocket.</em></h2>
        <p>Take your shifts, availability, leave and team updates with you. Install the Android app and sign in with the same account you use on the web.</p>
        <a className="site-android-button" href={buildUrl} target="_blank" rel="noopener noreferrer"><Download size={19} /> Get the Android APK <ArrowUpRight size={17} /></a>
        <small>Android only. Download the APK, then allow installation when your phone asks.</small>
      </div>
      <div className="site-android-qr" aria-label="QR code to this website's Android download section">
        <span className="site-android-qr-caption">OPEN ON YOUR PHONE</span>
        <div className="site-android-qr-frame"><canvas ref={canvas} width="152" height="152" aria-label="Scan to open the Android download section" style={{ opacity: qrReady ? 1 : 0 }} /></div>
        <strong>Scan to get the app</strong><span>{isLocal ? "The shareable QR will work on your live website." : "The QR always opens this page."}</span>
      </div>
    </div></div>
  </section>;
}
