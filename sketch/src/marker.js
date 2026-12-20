// Studio drawing tools, in points of the 360 wide artboard. The ink
// chosen in Sketch is also the color of the felt and the barrel collar.
export const marker=`<svg viewBox="0 0 48 141" width="48" height="141" aria-hidden="true">
 <defs>
  <linearGradient id="barrel"><stop stop-color="#595b61"/><stop offset=".06" stop-color="#a8a9ad"/><stop offset=".22" stop-color="#fdfdfa"/><stop offset=".45" stop-color="#e5e4e1"/><stop offset=".78" stop-color="#bdbcbc"/><stop offset=".94" stop-color="#77777b"/><stop offset="1" stop-color="#c5c5c4"/></linearGradient>
  <linearGradient id="resin"><stop stop-color="#090909"/><stop offset=".11" stop-color="#292829"/><stop offset=".25" stop-color="#5d5b5b"/><stop offset=".34" stop-color="#373637"/><stop offset=".62" stop-color="#1c1b1c"/><stop offset=".85" stop-color="#090909"/><stop offset=".98" stop-color="#38383a"/></linearGradient>
  <linearGradient id="nib" x2=".9" y2=".1"><stop stop-color="#fff" stop-opacity=".28"/><stop offset=".63" stop-opacity=".08"/><stop offset="1" stop-opacity=".65"/></linearGradient>
 </defs>
 <path id="vs-tip" d="M19 20 20 9Q21 1 24 1Q27 1 28 9L29 20Z" fill="var(--marker-ink,#181718)"/>
 <path d="M19 20 20 9Q21 1 24 1Q27 1 28 9L29 20Z" fill="url(#nib)" opacity=".7"/>
 <path d="M20 13 21 6Q22 2 23 2M23 10V6M26 12 25 5" stroke="#fff" stroke-width=".55" opacity=".28"/>
 <path d="M17 14Q24 12 31 14L32 24Q33 29 39 38L40 47H8L9 38Q15 29 16 24Z" fill="url(#resin)"/>
 <path d="M17 14Q24 12 31 14M9 38Q24 36 39 38" stroke="#868688" stroke-width=".9" fill="none"/>
 <path d="M6 47Q24 44 42 47V140H6Z" fill="url(#barrel)"/>
 <path d="M6 46Q24 43 42 46V55Q24 53 6 55Z" fill="var(--marker-ink,#181718)"/>
 <path d="M6 46Q24 43 42 46V55Q24 53 6 55Z" opacity=".43" fill="url(#nib)"/>
 <path d="M6 48Q24 46 42 48M6 56Q24 54 42 56" stroke="#fff" opacity=".44" fill="none"/>
 <path d="M6 54Q24 52 42 54" stroke="#090909" opacity=".33" fill="none"/>
 <path d="M14 60V135" stroke="#fff" stroke-width="1.1" opacity=".41"/>
</svg>`
export const rubber=`<svg viewBox="0 0 60 129" width="60" height="129" aria-hidden="true">
 <defs>
  <linearGradient id="rubber"><stop stop-color="#658a8f"/><stop offset=".1" stop-color="#abd3d0"/><stop offset=".26" stop-color="#cde6df"/><stop offset=".76" stop-color="#a9d3d1"/><stop offset=".95" stop-color="#87b4b5"/><stop offset="1" stop-color="#588682"/></linearGradient>
  <linearGradient id="sleeve"><stop stop-color="#9d9a90"/><stop offset=".06" stop-color="#e7e3db"/><stop offset=".17" stop-color="#fffcf3"/><stop offset=".75" stop-color="#f3f1e8"/><stop offset=".94" stop-color="#ddd9d0"/><stop offset="1" stop-color="#97948d"/></linearGradient>
 </defs>
 <path d="M5 114V22Q5 15 12 13L47 3Q55 1 55 10V114Z" fill="url(#rubber)"/>
 <path d="M6 23Q6 16 13 14L48 4Q54 3 54 8" stroke="#edfff9" stroke-width="1.4" opacity=".8" fill="none"/>
 <path fill="#3f6d6d" opacity=".54" d="M5 39H55V44H5Z"/>
 <rect x="3" y="41" width="54" height="82" rx="1.2" fill="url(#sleeve)"/>
 <path stroke="#fffefa" d="M5 42H55"/>
 <path stroke="#9a968e" opacity=".4" d="M52 43V121"/>
</svg>`
