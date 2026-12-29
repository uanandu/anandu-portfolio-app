/* Where letters go. With no form service, the visitor's own email app opens with the letter written, ready for them to send.
   To have the page send letters by itself, put the address of a form service (Formspree, Web3Forms or your own) in ENDPOINT. */
export const MAIL = 'anandu_dev@icloud.com', ENDPOINT = '';
export const mailto = letter => `mailto:${MAIL}?subject=${encodeURIComponent(letter.subject)}&body=${encodeURIComponent(letter.message)}`;
/* for visitors who read their mail in a browser */
const q = letter => ({ to: MAIL, subject: encodeURIComponent(letter.subject), body: encodeURIComponent(letter.message) });
export const gmail = letter => { const { to, subject, body } = q(letter); return `https://mail.google.com/mail/?view=cm&fs=1&to=${to}&su=${subject}&body=${body}`; };
export const outlook = letter => { const { to, subject, body } = q(letter); return `https://outlook.live.com/mail/0/deeplink/compose?to=${to}&subject=${subject}&body=${body}`; };
export async function post(letter) {
  const r = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(letter) });
  if (!r.ok) throw new Error('The form service answered ' + r.status);
}
