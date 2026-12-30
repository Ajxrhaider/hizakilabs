# Public link audit

Audit scope: curated production package, including static fallback pages and link hubs. The automated test `tests/public-links.test.js` checks same-site pages and fragment targets; the first audit found no missing internal targets. JavaScript-only states and destinations on independently hosted apps are not fully covered. The deployed www site may differ until the package is deployed and caches refreshed.

This inventory lists 96 unique external HTTP(S) anchor URLs from the generated public HTML, including query-string variants. Counts are occurrences across all public HTML files (including clean and legacy copies), not unique placements. Fetching a landing page does not verify interactive features or delivery. `mailto:` / `tel:` and form actions are excluded; no emails, messages, sign-ins, purchases, or forms were sent. API listings and automated page-fetch results are point-in-time checks, not guarantees. Failures or 403/400 responses do not prove a site is down.

## Follow-up

- `https://skillpathschools.com/`: supplied by the owner, added as requested, but the page-fetch service could not retrieve it; verify in a normal browser and check hosting/DNS if needed.
- `https://bb.hizakilabs.com/`: fetch failed; confirm in a browser and inspect hosting if unavailable.
- `https://os.hizakilabs.com/` returned Otaku Sync **documentation**, not the application dashboard. Confirm whether this is the intended link.
- The public GitHub repository listing did not include `interview-forge` or `why-tho`; direct API requests returned 403 for this integration. Check visibility or provide correct public URLs before changing them.
- The Out of Pucket Amazon Music URL returned “Problem finding content” from the fetch region; Boomplay reported territory restrictions. Check them from intended listener regions.
- TikTok, Instagram, X, Threads, Facebook, LinkedIn, WhatsApp, and Deezer blocked or failed automated fetching. Verify in a browser/app; this is not proof the URLs are broken.
- The old Skillpath Virtual Guide and its repository links were removed from this website's catalog, not deleted or shut down on their own hosts.

## Inventory

| External URL | Audit outcome | HTML occurrences |
| --- | --- | ---: |
| `https://api.whatsapp.com/send?phone=2349047287304` | Could not verify automatically | 4 |
| `https://audiomack.com/john-hizaki/album/undervolt-overclock` | Page fetched; playback or interaction not tested | 3 |
| `https://audiomack.com/john-hizaki/song/68f613e67e302` | Page fetched; playback or interaction not tested | 1 |
| `https://bb.hizakilabs.com/` | Could not verify automatically | 5 |
| `https://ccai.hizakilabs.com/` | Page fetched; functionality not tested | 2 |
| `https://co.hizakilabs.com/` | Page fetched; functionality not tested | 2 |
| `https://cover.hizakilabs.com/` | Page fetched; functionality not tested | 2 |
| `https://discord.gg/R3YqfNEFJb` | Page fetched; playback or interaction not tested | 4 |
| `https://ea.hizakilabs.com/` | Page fetched; functionality not tested | 2 |
| `https://ec.hizakilabs.com/` | Page fetched; functionality not tested | 2 |
| `https://fc.hizakilabs.com/` | Page fetched; functionality not tested | 2 |
| `https://gcc.hizakilabs.com/` | Page fetched; functionality not tested | 3 |
| `https://github.com/Ajxrhaider` | Account listed by GitHub API | 6 |
| `https://github.com/Ajxrhaider/Autotest-Solutions` | Repository listed publicly by GitHub API | 3 |
| `https://github.com/Ajxrhaider/Brick-Breaker` | Repository listed publicly by GitHub API | 4 |
| `https://github.com/Ajxrhaider/Roast` | Repository listed publicly by GitHub API | 1 |
| `https://github.com/Ajxrhaider/but-why` | Repository listed publicly by GitHub API | 1 |
| `https://github.com/Ajxrhaider/commit-craft` | Repository listed publicly by GitHub API | 1 |
| `https://github.com/Ajxrhaider/counter-offer` | Repository listed publicly by GitHub API | 1 |
| `https://github.com/Ajxrhaider/cover-letter-ghostwriter` | Repository listed publicly by GitHub API | 1 |
| `https://github.com/Ajxrhaider/edge-case` | Repository listed publicly by GitHub API | 1 |
| `https://github.com/Ajxrhaider/email-polite-ifier` | Repository listed publicly by GitHub API | 1 |
| `https://github.com/Ajxrhaider/emoji-alchemist` | Repository listed publicly by GitHub API | 1 |
| `https://github.com/Ajxrhaider/infinite-flashcards` | Repository listed publicly by GitHub API | 1 |
| `https://github.com/Ajxrhaider/interview-forge` | Not in public listing; API access denied (403) | 1 |
| `https://github.com/Ajxrhaider/jargon-buster` | Repository listed publicly by GitHub API | 1 |
| `https://github.com/Ajxrhaider/logic-gate` | Repository listed publicly by GitHub API | 1 |
| `https://github.com/Ajxrhaider/murder-paradox` | Repository listed publicly by GitHub API | 1 |
| `https://github.com/Ajxrhaider/past-tense` | Repository listed publicly by GitHub API | 1 |
| `https://github.com/Ajxrhaider/replicant-interrogation` | Repository listed publicly by GitHub API | 1 |
| `https://github.com/Ajxrhaider/repo-wrap` | Repository listed publicly by GitHub API | 1 |
| `https://github.com/Ajxrhaider/rouge-text` | Repository listed publicly by GitHub API | 1 |
| `https://github.com/Ajxrhaider/rpg-tutor` | Repository listed publicly by GitHub API | 1 |
| `https://github.com/Ajxrhaider/salem-17-survival` | Repository listed publicly by GitHub API | 1 |
| `https://github.com/Ajxrhaider/stoic-reframer` | Repository listed publicly by GitHub API | 1 |
| `https://github.com/Ajxrhaider/test-engine` | Repository listed publicly by GitHub API | 1 |
| `https://github.com/Ajxrhaider/the-gatekeeper` | Repository listed publicly by GitHub API | 1 |
| `https://github.com/Ajxrhaider/trauma-engine` | Repository listed publicly by GitHub API | 5 |
| `https://github.com/Ajxrhaider/trivia-knights` | Repository listed publicly by GitHub API | 1 |
| `https://github.com/Ajxrhaider/why-tho` | Not in public listing; API access denied (403) | 1 |
| `https://github.com/Ajxrhaider/xeno-guesser` | Repository listed publicly by GitHub API | 1 |
| `https://if.hizakilabs.com/` | Page fetched; functionality not tested | 2 |
| `https://instagram.com/asura_java` | Could not verify automatically | 6 |
| `https://jb.hizakilabs.com/` | Page fetched; functionality not tested | 2 |
| `https://kick.com/john-hizaki` | Page fetched; playback or interaction not tested | 4 |
| `https://link.deezer.com/s/31Rf03Yq1cABsbuGVFMzX` | Could not verify automatically | 3 |
| `https://link.deezer.com/s/31RflLlKMmAldsNIds3Jq` | Could not verify automatically | 1 |
| `https://linkedin.com/in/john-hizaki-32ba3b3b2` | Could not verify automatically | 3 |
| `https://logic.hizakilabs.com/` | Page fetched; functionality not tested | 2 |
| `https://meals.hizakilabs.com/` | Page fetched; functionality not tested | 2 |
| `https://mp.hizakilabs.com/` | Page fetched; functionality not tested | 2 |
| `https://music.amazon.co.uk/albums/B0FZDKPT2Q?marketplaceId=A1F83G8C2ARO7P&musicTerritory=GB&ref=dm_sh_GsIBaTb77i9A0ru1oglCMFYDQ` | Problem finding content; check region / availability | 1 |
| `https://music.amazon.co.uk/albums/B0G5S5B4N4?marketplaceId=A1F83G8C2ARO7P&musicTerritory=GB&ref=dm_sh_avGgImhA7W7V1Oj1GG0yWhw2g` | Loading page only; destination not verified | 3 |
| `https://music.apple.com/us/album/out-of-pucket-single/1850039557` | Page fetched; playback or interaction not tested | 1 |
| `https://music.apple.com/us/album/undervolt-overclock/1859696947` | Page fetched; playback or interaction not tested | 3 |
| `https://open.spotify.com/album/0tnYSzuGyz5YSbqPCoDhbB?si=uxKC7yMuTqmlnj3WadlDZw` | Page fetched; playback not tested | 3 |
| `https://open.spotify.com/album/6ldri5cvulefApRn08SUpA?si=MTgP26ABRT2LgbWHHnZ88w` | Page fetched; playback not tested | 1 |
| `https://open.spotify.com/artist/3k6Cy1fgDhQtNqc8AmayGD` | Page fetched; playback not tested | 13 |
| `https://open.spotify.com/artist/3k6Cy1fgDhQtNqc8AmayGD?si=b1Hr_N5xSfq28WBL1MWsOw` | Base page fetched; query variant not individually checked | 1 |
| `https://open.spotify.com/show/5kWl29kyLskkNsVgwmkfQ0` | Page fetched; playback not tested | 2 |
| `https://open.spotify.com/show/5kWl29kyLskkNsVgwmkfQ0?si=GBKRD7DASbi2kKWM_qU6Hw` | Base page fetched; query variant not individually checked | 1 |
| `https://open.spotify.com/show/5kWl29kyLskkNsVgwmkfQ0?si=c826f7587da242cd` | Base page fetched; query variant not individually checked | 5 |
| `https://os.hizakilabs.com/` | Page fetched; functionality not tested | 2 |
| `https://pastt.hizakilabs.com/` | Page fetched; functionality not tested | 2 |
| `https://resumeaudit.hizakilabs.com/` | Page fetched; functionality not tested | 2 |
| `https://reword.hizakilabs.com/` | Page fetched; functionality not tested | 2 |
| `https://rgt.hizakilabs.com/` | Page fetched; functionality not tested | 2 |
| `https://ri.hizakilabs.com/` | Page fetched; functionality not tested | 2 |
| `https://rpt.hizakilabs.com/` | Page fetched; functionality not tested | 2 |
| `https://rw.hizakilabs.com/` | Page fetched; functionality not tested | 2 |
| `https://s17s.hizakilabs.com/` | Page fetched; functionality not tested | 2 |
| `https://skillpathschools.com/` | Could not verify automatically | 5 |
| `https://soundcloud.com/asura_java/out-of-pucket?si=13047fc32b864c91a43773ba218ff57b&utm_source=clipboard&utm_medium=text&utm_campaign=social_sharing` | Page fetched; playback or interaction not tested | 1 |
| `https://soundcloud.com/asura_java/sets/undervolt-overclock?si=dbb5973ed1924d0da1e8578efb5f3eb8&utm_source=clipboard&utm_medium=text&utm_campaign=social_sharing` | Page fetched; playback or interaction not tested | 3 |
| `https://sr.hizakilabs.com/` | Page fetched; functionality not tested | 2 |
| `https://t.me/asurajava` | Page fetched; playback or interaction not tested | 4 |
| `https://te.hizakilabs.com/` | Page fetched; functionality not tested | 2 |
| `https://th.hizakilabs.com/` | Page fetched; functionality not tested | 2 |
| `https://tidal.com/album/465465887/u` | Page fetched; playback or interaction not tested | 1 |
| `https://tidal.com/album/480073217/u` | Page fetched; playback or interaction not tested | 1 |
| `https://tiktok.com/@john_hizaki` | Could not verify automatically | 4 |
| `https://tk.hizakilabs.com/` | Page fetched; functionality not tested | 2 |
| `https://twitter.com/asura_java` | Could not verify automatically | 1 |
| `https://why.hizakilabs.com/` | Page fetched; functionality not tested | 3 |
| `https://wt.hizakilabs.com/` | Page fetched; functionality not tested | 2 |
| `https://www.boomplay.com/albums/117565665?srModel=COPYLINK&srList=WEB&share_content=album&share_channel=copylink&share_platform=web` | Page fetched; playback or interaction not tested | 1 |
| `https://www.boomplay.com/artists/117565664?from=&srModel=COPYLINK&srList=WEB&share_content=artist&share_channel=copylink&share_platform=web` | Page fetched; playback or interaction not tested | 3 |
| `https://www.facebook.com/asurajava` | Could not verify automatically | 4 |
| `https://www.threads.com/@asura_java` | Could not verify automatically | 4 |
| `https://www.twitch.tv/john_hizaki` | Page fetched; playback or interaction not tested | 4 |
| `https://www.youtube.com/@Ajxrhaider` | Page fetched; playback or interaction not tested | 3 |
| `https://www.youtube.com/@Asura.j` | Page fetched; playback or interaction not tested | 3 |
| `https://www.youtube.com/channel/UC7AxjbfzPFxy48B4q3GrxlA` | Page fetched; playback or interaction not tested | 4 |
| `https://x.com/asura_java` | Could not verify automatically | 6 |
| `https://xg.hizakilabs.com/` | Page fetched; functionality not tested | 2 |
| `https://youtube.com/@Asura.j` | Not individually verified | 5 |
