function doPost(e) {
  const reply = ok => ContentService.createTextOutput(JSON.stringify({ok})).setMimeType(ContentService.MimeType.JSON);
  try {
    if (e.contentLength > 1024) return reply(false);
    const {token,email,id} = JSON.parse(e.postData.contents);
    const hash = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, token).map(n => (n & 255).toString(16).padStart(2,'0')).join('');
    if (hash !== 'REPLACE_WITH_SHA256_HEX') return reply(false);
    if (typeof email !== 'string' || email.length > 254 || !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email)) return reply(false);
    if (typeof id !== 'string' || !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(id)) return reply(false);
    const lock = LockService.getScriptLock();
    if (!lock.tryLock(3000)) return reply(false);
    try {
      const props = PropertiesService.getScriptProperties();
      const day = Math.floor(Date.now()/86400000);
      const sent = JSON.parse(props.getProperty('sent') || '{}');
      const ids = sent.day === day ? sent.ids : [];
      if (ids.includes(id) || ids.length >= 25) return reply(false);
      props.setProperty('sent', JSON.stringify({day, ids: ids.concat(id)}));
    } finally { lock.releaseLock(); }
    MailApp.sendEmail({to:email, name:'TokenTrim', subject:'Your TokenTrim cost report', body:'Here is your requested report.\n\nhttps://tokentrim.reachsky312.workers.dev/report/' + id + '\n\nAnyone with the link can see models, request volumes and estimated savings. Share only with people you trust. If you did not request this report, you can ignore this email.'});
    return reply(true);
  } catch (_) { return reply(false); }
}
