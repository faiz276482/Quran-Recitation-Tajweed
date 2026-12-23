/* where the recordings of one āyah are: the chosen qari on two servers. The ONLY place that builds these addresses. */
function qariUrls(s,a,rec=$("rec").value){return [`https://everyayah.com/data/${rec}/${pad3(s)}${pad3(a)}.mp3`,`https://cdn.islamic.network/quran/audio/128/${ALT[rec]}/${gid(s,a)}.mp3`]}
/* the same, then al-ʿAfāsī if the chosen qari can't be loaded */
const cpUrls=(s,a)=>[...qariUrls(s,a),`https://cdn.islamic.network/quran/audio/128/ar.alafasy/${gid(s,a)}.mp3`];
